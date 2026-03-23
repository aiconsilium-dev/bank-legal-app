import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { getDB } from '../services/database';
import { generateChatResponse, generateDocumentDraft, ChatMessage } from '../services/aiService';
import { calculateDebt } from '../services/debtCalculator';
import { CASES } from '../data/cases';

const router = Router();

// POST /api/consult/start
router.post('/start', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const db = getDB();
    const consultId = uuidv4();
    const userId = req.user!.userId;

    db.prepare(
      'INSERT INTO consults (id, user_id, status) VALUES (?, ?, ?)'
    ).run(consultId, userId, 'active');

    const welcomeMessage = '안녕하세요! 뱅크법률집사입니다. 어떤 상황이신가요? 아래 버튼을 선택하거나 직접 상황을 설명해 주세요.';

    // 첫 메시지 저장
    db.prepare(
      'INSERT INTO messages (id, consult_id, role, content) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), consultId, 'assistant', welcomeMessage);

    res.json({
      consultId,
      welcomeMessage,
      quickOptions: ['채무자 연체', '시효 만료 걱정', '금감원 민원', '채무자 사망', '기타'],
    });
  } catch (error) {
    console.error('Start consult error:', error);
    res.status(500).json({ error: '상담을 시작할 수 없습니다.' });
  }
});

// POST /api/consult/:id/message
router.post('/:id/message', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { message, quickSelect } = req.body;
    const db = getDB();

    // 상담 확인
    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId);
    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    // 메시지 히스토리 로드
    const dbMessages = db.prepare('SELECT * FROM messages WHERE consult_id = ? ORDER BY created_at ASC').all(id) as {
      role: string;
      content: string;
    }[];

    const userMessage = quickSelect ? `[빠른선택: ${quickSelect}] ${message || quickSelect}` : message;

    // 사용자 메시지 저장
    db.prepare('INSERT INTO messages (id, consult_id, role, content) VALUES (?, ?, ?, ?)').run(
      uuidv4(),
      id,
      'user',
      userMessage
    );

    const chatHistory: ChatMessage[] = dbMessages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));
    chatHistory.push({ role: 'user', content: userMessage });

    // AI 응답 생성
    const aiResponse = await generateChatResponse(chatHistory, quickSelect);

    // AI 메시지 저장
    const metadata = aiResponse.diagnosis ? JSON.stringify({ diagnosis: aiResponse.diagnosis }) : null;
    db.prepare('INSERT INTO messages (id, consult_id, role, content, metadata) VALUES (?, ?, ?, ?, ?)').run(
      uuidv4(),
      id,
      'assistant',
      aiResponse.message,
      metadata
    );

    // 진단 결과가 있으면 상담 업데이트
    if (aiResponse.diagnosis) {
      db.prepare(
        'UPDATE consults SET case_type = ?, case_name = ?, summary = ?, updated_at = datetime("now") WHERE id = ?'
      ).run(aiResponse.diagnosis.caseType, aiResponse.diagnosis.caseName, aiResponse.diagnosis.summary, id);
    }

    res.json({
      aiMessage: aiResponse.message,
      quickOptions: aiResponse.quickOptions,
      diagnosis: aiResponse.diagnosis,
    });
  } catch (error) {
    console.error('Message error:', error);
    res.status(500).json({ error: 'AI 응답 생성에 실패했습니다.' });
  }
});

// GET /api/consult/:id/documents
router.get('/:id/documents', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | { case_type: string; case_name: string; summary: string }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    const caseData = CASES[consult.case_type];
    if (!caseData) {
      return res.status(400).json({ error: '케이스 정보를 찾을 수 없습니다.' });
    }

    res.json({
      caseType: consult.case_type,
      caseName: caseData.name,
      summary: consult.summary,
      description: caseData.description,
      estimatedTime: caseData.estimatedTime,
      procedureSteps: caseData.procedureSteps,
      documents: caseData.documents,
    });
  } catch (error) {
    console.error('Documents error:', error);
    res.status(500).json({ error: '서류 목록을 불러올 수 없습니다.' });
  }
});

// GET /api/consult/:id/form
router.get('/:id/form', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | { case_type: string; form_data: string | null }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    const caseData = CASES[consult.case_type];
    if (!caseData) {
      return res.status(400).json({ error: '케이스 정보를 찾을 수 없습니다.' });
    }

    res.json({
      caseType: consult.case_type,
      formFields: caseData.formFields,
      savedData: consult.form_data ? JSON.parse(consult.form_data) : null,
    });
  } catch (error) {
    console.error('Form error:', error);
    res.status(500).json({ error: '폼 정보를 불러올 수 없습니다.' });
  }
});

// POST /api/consult/:id/form
router.post('/:id/form', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { formData } = req.body;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | { case_type: string }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    // 채권 계산
    let calculations: Record<string, number> = {};
    if (formData.principal && formData.overdueStartDate) {
      const calc = calculateDebt({
        principal: parseInt(String(formData.principal).replace(/,/g, '')),
        interestRate: parseFloat(formData.interestRate || '0'),
        penaltyRate: parseFloat(formData.penaltyRate || '0'),
        loanDate: formData.loanDate,
        overdueStartDate: formData.overdueStartDate,
      });
      calculations = {
        principal: calc.principal,
        interest: calc.interest,
        penaltyInterest: calc.penaltyInterest,
        totalClaim: calc.totalClaim,
        stampDuty: calc.stampDuty,
        deliveryFee: calc.deliveryFee,
        interestDays: calc.interestDays,
        penaltyDays: calc.penaltyDays,
      };
    }

    db.prepare(
      'UPDATE consults SET form_data = ?, calculations = ?, updated_at = datetime("now") WHERE id = ?'
    ).run(JSON.stringify(formData), JSON.stringify(calculations), id);

    res.json({ success: true, calculations });
  } catch (error) {
    console.error('Form submit error:', error);
    res.status(500).json({ error: '폼 저장에 실패했습니다.' });
  }
});

// POST /api/consult/:id/generate
router.post('/:id/generate', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | {
          case_type: string;
          form_data: string | null;
          calculations: string | null;
          user_id: string;
        }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    if (!consult.form_data) {
      return res.status(400).json({ error: '먼저 정보를 입력해주세요.' });
    }

    const formData = JSON.parse(consult.form_data);
    const calculations = consult.calculations ? JSON.parse(consult.calculations) : {};

    // 기관명 추가
    const userInfo = db.prepare('SELECT org_name FROM users WHERE id = ?').get(consult.user_id) as
      | { org_name: string }
      | undefined;
    if (userInfo) {
      formData.orgName = userInfo.org_name;
    }

    // AI 초안 생성
    const documents = await generateDocumentDraft({
      caseType: consult.case_type,
      formData,
      calculations,
    });

    // 서류 저장
    db.prepare(
      'UPDATE consults SET documents = ?, status = ?, updated_at = datetime("now") WHERE id = ?'
    ).run(JSON.stringify(documents), 'preview', id);

    res.json({ documents });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ error: '서류 초안 생성에 실패했습니다.' });
  }
});

// GET /api/consult/:id/preview
router.get('/:id/preview', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDB();

    const consult = db
      .prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?')
      .get(id, req.user!.userId) as
      | {
          case_type: string;
          case_name: string;
          summary: string;
          form_data: string | null;
          calculations: string | null;
          documents: string | null;
        }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    res.json({
      caseType: consult.case_type,
      caseName: consult.case_name,
      summary: consult.summary,
      formData: consult.form_data ? JSON.parse(consult.form_data) : null,
      calculations: consult.calculations ? JSON.parse(consult.calculations) : null,
      documents: consult.documents ? JSON.parse(consult.documents) : [],
    });
  } catch (error) {
    console.error('Preview error:', error);
    res.status(500).json({ error: '미리보기를 불러올 수 없습니다.' });
  }
});

// POST /api/consult/:id/download
router.post('/:id/download', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { documentIndex } = req.body;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | {
          case_name: string;
          documents: string | null;
        }
      | undefined;

    if (!consult || !consult.documents) {
      return res.status(404).json({ error: '서류를 찾을 수 없습니다.' });
    }

    const documents = JSON.parse(consult.documents);
    const doc = documentIndex !== undefined ? documents[documentIndex] : documents[0];

    if (!doc) {
      return res.status(404).json({ error: '서류를 찾을 수 없습니다.' });
    }

    // 텍스트 파일로 다운로드 (PDF 생성 라이브러리 없이)
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.name)}.txt"`);
    res.send(doc.content);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: '다운로드에 실패했습니다.' });
  }
});

// POST /api/consult/:id/complete
router.post('/:id/complete', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { saveReference } = req.body;
    const db = getDB();

    const consult = db.prepare('SELECT * FROM consults WHERE id = ? AND user_id = ?').get(id, req.user!.userId) as
      | {
          case_type: string;
          case_name: string;
          summary: string;
        }
      | undefined;

    if (!consult) {
      return res.status(404).json({ error: '상담을 찾을 수 없습니다.' });
    }

    db.prepare('UPDATE consults SET status = ?, updated_at = datetime("now") WHERE id = ?').run('completed', id);

    if (saveReference) {
      db.prepare(
        'INSERT INTO references_lib (id, consult_id, title, case_type, summary) VALUES (?, ?, ?, ?, ?)'
      ).run(uuidv4(), id, `${consult.case_name} — ${new Date().toLocaleDateString('ko-KR')}`, consult.case_type, consult.summary);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Complete error:', error);
    res.status(500).json({ error: '완료 처리에 실패했습니다.' });
  }
});

export default router;
