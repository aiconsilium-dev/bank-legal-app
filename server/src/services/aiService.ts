import OpenAI from 'openai';
import { CASES } from '../data/cases';

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'demo-key',
    });
  }
  return openaiClient;
}

export interface DiagnosisResult {
  caseType: string;
  caseName: string;
  description: string;
  documents: string[];
  estimatedTime: number;
  summary: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const SYSTEM_PROMPT = `당신은 은행 법률 전문 AI 어시스턴트입니다. 
행원이 상담하는 법률 상황을 분석하여 필요한 절차와 서류를 안내합니다.

## 역할
- 행원이 설명하는 상황을 듣고 추가 정보를 질문하여 정확한 법률 케이스를 판단합니다
- 담보 여부, 연체 기간, 집행권원 유무 등 핵심 정보를 파악합니다
- 충분한 정보가 모이면 진단 결과를 JSON 형태로 제공합니다

## 케이스 분류
- case1_auction: 임의경매 신청 (담보 있음 + 3개월 이상 연체)
- case2_certified_mail: 내용증명 발송 (담보 있음 + 3개월 미만 연체, 또는 시효만료 걱정)
- case3_payment_order: 지급명령 신청 (담보 없음 + 집행권원 없음)
- case4_attachment: 채권 압류 및 전부명령 (담보 없음 + 집행권원 있음)
- case5a_fss_interest: 금감원 답변서 — 금리인하
- case5b_fss_misselling: 금감원 답변서 — 불완전판매
- case7_inheritance: 상속 채권 처리 (채무자 사망)

## 응답 규칙
1. 충분한 정보가 없을 때: 자연스럽게 추가 질문
2. 충분한 정보가 모였을 때: 다음 JSON 블록을 메시지 끝에 추가

\`\`\`json
{
  "diagnosis": {
    "caseType": "case1_auction",
    "caseName": "임의경매 신청",
    "summary": "채무자 3개월 이상 연체, 부동산 담보 보유",
    "estimatedTime": 15
  }
}
\`\`\`

## 톤앤매너
- 전문적이지만 친근한 어조
- 한국어로 응답
- 간결하고 명확하게`;

/**
 * 빠른 선택 버튼에 대한 초기 응답 생성 (OpenAI 없이)
 */
function getQuickSelectResponse(quickSelect: string): {
  message: string;
  quickOptions?: string[];
} {
  switch (quickSelect) {
    case '채무자연체':
      return {
        message:
          '채무자 연체 상황이군요. 정확한 절차를 안내하기 위해 몇 가지 확인이 필요합니다.\n\n담보(부동산, 차량 등)가 설정되어 있나요?',
        quickOptions: ['담보 있음', '담보 없음'],
      };
    case '시효만료':
      return {
        message:
          '소멸시효 만료 걱정이시군요. 시효가 만료되기 전에 중단 조치를 취해야 합니다.\n\n현재 시효 만료까지 얼마나 남았나요?',
        quickOptions: ['1개월 미만', '1~3개월', '3개월 이상'],
      };
    case '금감원민원':
      return {
        message: '금감원 민원이 접수되었군요. 민원의 종류가 무엇인가요?',
        quickOptions: ['금리인하 요구', '불완전판매 주장', '기타'],
      };
    case '채무자사망':
      return {
        message:
          '채무자 사망 상황이군요. 상속인 조사와 채권 보전 조치가 필요합니다.\n\n현재 상속인 파악이 되어 있나요?',
        quickOptions: ['상속인 파악 완료', '상속인 파악 중', '상속 포기 예상'],
      };
    default:
      return {
        message: '어떤 상황인지 좀 더 자세히 말씀해 주시겠어요?',
      };
  }
}

/**
 * AI 채팅 응답 생성
 */
export async function generateChatResponse(
  messages: ChatMessage[],
  quickSelect?: string
): Promise<{
  message: string;
  quickOptions?: string[];
  diagnosis?: DiagnosisResult;
}> {
  // 빠른 선택인 경우 OpenAI 없이 처리
  if (quickSelect && messages.length <= 1) {
    return getQuickSelectResponse(quickSelect);
  }

  const apiKey = process.env.OPENAI_API_KEY;

  // API 키가 없거나 데모 키인 경우 목 응답
  if (!apiKey || apiKey === 'demo-key' || apiKey.startsWith('sk-your')) {
    return getMockResponse(messages, quickSelect);
  }

  try {
    const openai = getOpenAI();

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content || '';
    return parseAIResponse(content);
  } catch (error) {
    console.error('OpenAI API error:', error);
    return getMockResponse(messages, quickSelect);
  }
}

/**
 * AI 응답 파싱 (JSON 블록 추출)
 */
function parseAIResponse(content: string): {
  message: string;
  quickOptions?: string[];
  diagnosis?: DiagnosisResult;
} {
  const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
  let diagnosis: DiagnosisResult | undefined;
  let cleanMessage = content;

  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1]);
      if (parsed.diagnosis) {
        const caseData = CASES[parsed.diagnosis.caseType];
        diagnosis = {
          ...parsed.diagnosis,
          documents: caseData?.documents.map((d) => d.name) || [],
        };
        cleanMessage = content.replace(/```json[\s\S]*?```/, '').trim();
      }
    } catch (e) {
      console.error('JSON parse error:', e);
    }
  }

  return { message: cleanMessage, diagnosis };
}

/**
 * 목 응답 (API 키 없을 때)
 */
function getMockResponse(
  messages: ChatMessage[],
  quickSelect?: string
): {
  message: string;
  quickOptions?: string[];
  diagnosis?: DiagnosisResult;
} {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';

  // 담보 있음 + 연체 기간 흐름
  if (lastMessage.includes('담보 있음') || lastMessage.includes('담보가 있')) {
    return {
      message: '담보가 설정되어 있군요. 연체가 시작된 지 얼마나 되었나요?',
      quickOptions: ['3개월 미만', '3~6개월', '6개월 이상'],
    };
  }

  if (
    lastMessage.includes('3개월') ||
    lastMessage.includes('6개월') ||
    lastMessage.includes('연체') ||
    lastMessage.includes('개월')
  ) {
    const isLongOverdue =
      lastMessage.includes('3~6개월') ||
      lastMessage.includes('6개월 이상') ||
      lastMessage.includes('3개월 이상') ||
      lastMessage.includes('이상');

    if (isLongOverdue) {
      const caseData = CASES['case1_auction'];
      return {
        message:
          '연체 기간이 3개월 이상이고 담보가 있는 경우, **임의경매 신청**을 진행하실 수 있습니다.\n\n담보 부동산에 대해 경매를 신청하여 채권을 회수하는 절차입니다.',
        diagnosis: {
          caseType: 'case1_auction',
          caseName: '임의경매 신청',
          description: '담보 부동산에 대한 임의경매 신청',
          documents: caseData.documents.map((d) => d.name),
          estimatedTime: caseData.estimatedTime,
          summary: '채무자 3개월 이상 연체, 부동산 담보 보유',
        },
      };
    } else {
      const caseData = CASES['case2_certified_mail'];
      return {
        message:
          '연체 기간이 아직 3개월 미만이군요. 이 경우 **내용증명 발송**을 통해 채무이행을 촉구하고 경과를 관찰하는 것이 적절합니다.',
        diagnosis: {
          caseType: 'case2_certified_mail',
          caseName: '내용증명 발송',
          description: '채무이행 촉구 내용증명 발송',
          documents: caseData.documents.map((d) => d.name),
          estimatedTime: caseData.estimatedTime,
          summary: '연체 3개월 미만, 담보 있음',
        },
      };
    }
  }

  if (lastMessage.includes('담보 없음') || lastMessage.includes('담보가 없')) {
    return {
      message: '담보가 없군요. 집행권원(확정판결, 지급명령 등)이 있나요?',
      quickOptions: ['집행권원 있음', '집행권원 없음'],
    };
  }

  if (lastMessage.includes('집행권원 있음')) {
    const caseData = CASES['case4_attachment'];
    return {
      message:
        '집행권원이 있으므로 **채권 압류 및 전부명령** 신청이 가능합니다. 채무자의 예금, 급여 등을 압류할 수 있습니다.',
      diagnosis: {
        caseType: 'case4_attachment',
        caseName: '채권 압류 및 전부명령',
        description: '집행권원 기반 채권 압류',
        documents: caseData.documents.map((d) => d.name),
        estimatedTime: caseData.estimatedTime,
        summary: '담보 없음, 집행권원 보유',
      },
    };
  }

  if (lastMessage.includes('집행권원 없음')) {
    const caseData = CASES['case3_payment_order'];
    return {
      message:
        '집행권원이 없는 경우 먼저 **지급명령 신청**을 통해 집행권원을 확보해야 합니다. 법원에 지급명령을 신청하면 채무자가 이의를 제기하지 않는 한 2주 내 확정됩니다.',
      diagnosis: {
        caseType: 'case3_payment_order',
        caseName: '지급명령 신청',
        description: '집행권원 확보를 위한 지급명령',
        documents: caseData.documents.map((d) => d.name),
        estimatedTime: caseData.estimatedTime,
        summary: '담보 없음, 집행권원 없음',
      },
    };
  }

  if (lastMessage.includes('금리인하') || lastMessage.includes('금리 인하')) {
    const caseData = CASES['case5a_fss_interest'];
    return {
      message:
        '금리인하 요구 민원이군요. 금감원 답변서를 작성해 드리겠습니다. 현행 이자율과 민원인 요구 이자율을 확인해 주세요.',
      diagnosis: {
        caseType: 'case5a_fss_interest',
        caseName: '금감원 답변서 — 금리인하',
        description: '금감원 금리인하 민원 답변서',
        documents: caseData.documents.map((d) => d.name),
        estimatedTime: caseData.estimatedTime,
        summary: '금감원 금리인하 민원 접수',
      },
    };
  }

  if (lastMessage.includes('불완전판매') || lastMessage.includes('불완전 판매')) {
    const caseData = CASES['case5b_fss_misselling'];
    return {
      message: '불완전판매 민원이군요. 판매 당시 서류 및 녹취 확인이 필요합니다.',
      diagnosis: {
        caseType: 'case5b_fss_misselling',
        caseName: '금감원 답변서 — 불완전판매',
        description: '금감원 불완전판매 민원 답변서',
        documents: caseData.documents.map((d) => d.name),
        estimatedTime: caseData.estimatedTime,
        summary: '금감원 불완전판매 민원 접수',
      },
    };
  }

  // 기본 응답
  return {
    message:
      '상황을 좀 더 구체적으로 말씀해 주시겠어요? 채무자 연체 상황, 담보 유무, 현재 진행 상황 등을 알려주시면 더 정확한 안내가 가능합니다.',
    quickOptions: ['채무자 연체', '시효 만료 걱정', '금감원 민원', '채무자 사망'],
  };
}

/**
 * AI 서류 초안 생성
 */
export async function generateDocumentDraft(params: {
  caseType: string;
  formData: Record<string, string>;
  calculations?: Record<string, number>;
}): Promise<{ name: string; content: string }[]> {
  const { caseType, formData, calculations } = params;
  const caseData = CASES[caseType];

  if (!caseData) {
    throw new Error(`Unknown case type: ${caseType}`);
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const autoDocuments = caseData.documents.filter((d) => d.type === 'ai_auto');

  // API 키 없으면 목 초안 생성
  if (!apiKey || apiKey === 'demo-key' || apiKey.startsWith('sk-your')) {
    return generateMockDraft(caseType, formData, calculations, autoDocuments);
  }

  try {
    const openai = getOpenAI();
    const results = [];

    for (const doc of autoDocuments) {
      const prompt = buildDocumentPrompt(caseType, doc, formData, calculations);

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content:
              '당신은 은행 법무팀 전문가입니다. 주어진 정보를 바탕으로 정확하고 전문적인 법률 서류 초안을 작성합니다.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      results.push({
        name: doc.name,
        content: response.choices[0]?.message?.content || '',
      });
    }

    return results;
  } catch (error) {
    console.error('OpenAI document generation error:', error);
    return generateMockDraft(caseType, formData, calculations, autoDocuments);
  }
}

function buildDocumentPrompt(
  caseType: string,
  doc: { name: string; template?: string },
  formData: Record<string, string>,
  calculations?: Record<string, number>
): string {
  const dataStr = Object.entries(formData)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');

  const calcStr = calculations
    ? Object.entries(calculations)
        .map(([k, v]) => `${k}: ${v.toLocaleString('ko-KR')}원`)
        .join('\n')
    : '';

  return `다음 정보를 바탕으로 "${doc.name}" 서류를 작성해주세요.

## 입력 정보
${dataStr}

${calcStr ? `## 계산 결과\n${calcStr}` : ''}

## 요구사항
- 법원 제출용 공식 서류 형식으로 작성
- 한국어 공문서 형식 준수
- 날짜, 금액 등 모든 수치 정확히 기재
- 법적으로 필요한 모든 항목 포함`;
}

function generateMockDraft(
  caseType: string,
  formData: Record<string, string>,
  calculations: Record<string, number> | undefined,
  documents: { name: string }[]
): { name: string; content: string }[] {
  const today = new Date().toLocaleDateString('ko-KR');
  const calc = calculations || {};

  const templates: Record<string, (name: string) => string> = {
    case1_auction: (docName) => {
      if (docName === '임의경매신청서') {
        return `임  의  경  매  신  청  서

사    건   2024타경XXXXX 부동산임의경매
채  권  자   ${formData.orgName || '○○은행'} (대표이사 ○○○)
              주소: 서울특별시 ○○구 ○○로 ○○
채  무  자   ${formData.debtorName || '홍길동'}
              주민등록번호: ${formData.debtorId || 'XXX-XXXXXXX'}
              주소: ○○시 ○○구 ○○동 ○○번지

청  구  채  권  의  표  시

1. 대여금 원금      : ${(calc.principal || 0).toLocaleString('ko-KR')}원
2. 이자 (약정이자율 ${formData.interestRate || ''}%)  : ${(calc.interest || 0).toLocaleString('ko-KR')}원
3. 지연손해금       : ${(calc.penaltyInterest || 0).toLocaleString('ko-KR')}원
   계              : ${(calc.totalClaim || 0).toLocaleString('ko-KR')}원

담  보  물  의  표  시
부동산: ${formData.propertyRegisterNumber || '○○시 ○○구 ○○동 ○○번지'}

신    청    취    지

별지 목록 기재 부동산에 대하여 임의경매 개시결정을 구합니다.

신    청    이    유

1. 채권자는 채무자에게 금 ${(calc.principal || 0).toLocaleString('ko-KR')}원을 대여하였습니다.
2. 채무자는 ${formData.overdueStartDate || ''}부터 변제를 지체하고 있습니다.
3. 채권자는 위 채권의 담보로 채무자 소유의 별지 목록 기재 부동산에 근저당권을 취득하였습니다.
4. 이에 위 부동산에 대하여 경매를 신청합니다.

첨  부  서  류

1. 여신거래기본약정서 사본 1부
2. 근저당권설정계약서 사본 1부
3. 부동산등기부등본 1부
4. 채권계산서 1부

${today}

채  권  자  ${formData.orgName || '○○은행'}  (인)

${formData.court || '서울중앙지방법원'} 귀중`;
      }
      return generateDefaultDraft(docName, formData, calc, today);
    },
    case2_certified_mail: (docName) => {
      if (docName === '내용증명서') {
        return `내    용    증    명

발    신    인  : ${formData.orgName || '○○은행'}
                  서울특별시 ○○구 ○○로 ○○
수    신    인  : ${formData.debtorName || '홍길동'}
                  ${formData.debtorAddress || '○○시 ○○구 ○○동 ○○번지'}
제         목  : 채무 이행 촉구 및 소멸시효 중단 통보

위 수신인에게 아래와 같이 통보합니다.

─────────────────────────────────────────

아  래

1. 귀하는 당행과의 여신거래 (계좌번호: ${formData.accountNumber || 'XXX-XXXX-XXXX'})에 의하여 
   금 ${(formData.principal ? parseInt(formData.principal) : 0).toLocaleString('ko-KR')}원의 채무를 부담하고 있습니다.

2. 귀하는 ${formData.overdueStartDate || ''}부터 약정된 원리금을 납부하지 않고 있으며,
   현재 미납 총액은 금 ${(formData.totalDebt ? parseInt(formData.totalDebt) : 0).toLocaleString('ko-KR')}원입니다.

3. 이에 본 내용증명 서면이 귀하에게 도달한 날로부터 
   ${formData.paymentDeadline ? new Date(formData.paymentDeadline).toLocaleDateString('ko-KR') : '14일'} 이내에 
   상기 채무 전액을 당행에 변제하여 주시기 바랍니다.

4. 만일 위 기한까지 변제가 이루어지지 않을 경우, 당행은 법적 조치를 취할 것임을 통보합니다.

5. 본 통보는 민법 제174조에 의한 소멸시효 중단을 위한 것이기도 합니다.

─────────────────────────────────────────

${today}

${formData.orgName || '○○은행'}  대표이사  ○○○  (인)`;
      }
      return generateDefaultDraft(docName, formData, calc, today);
    },
  };

  const templateFn = templates[caseType];

  return documents.map((doc) => ({
    name: doc.name,
    content: templateFn ? templateFn(doc.name) : generateDefaultDraft(doc.name, formData, calc, today),
  }));
}

function generateDefaultDraft(
  docName: string,
  formData: Record<string, string>,
  calculations: Record<string, number>,
  today: string
): string {
  return `${docName}

작성일: ${today}
채무자: ${formData.debtorName || '○○○'}
계좌번호: ${formData.accountNumber || 'XXX-XXXX-XXXX'}

채권 내역:
- 원금: ${(calculations.principal || 0).toLocaleString('ko-KR')}원
- 이자: ${(calculations.interest || 0).toLocaleString('ko-KR')}원
- 지연손해금: ${(calculations.penaltyInterest || 0).toLocaleString('ko-KR')}원
- 합계: ${(calculations.totalClaim || 0).toLocaleString('ko-KR')}원

※ 본 서류는 AI에 의해 자동 생성된 초안입니다. 제출 전 반드시 검토하세요.`;
}
