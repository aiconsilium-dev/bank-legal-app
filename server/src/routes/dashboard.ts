import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { getDB } from '../services/database';

const router = Router();

// GET /api/dashboard
router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const db = getDB();
    const userId = req.user!.userId;

    // 최근 상담 목록
    const recentConsults = db
      .prepare(
        `SELECT id, case_type, case_name, summary, status, created_at, updated_at 
         FROM consults 
         WHERE user_id = ? 
         ORDER BY updated_at DESC 
         LIMIT 10`
      )
      .all(userId);

    // 이번 달 사용량
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyUsage = db
      .prepare(
        `SELECT COUNT(*) as count 
         FROM consults 
         WHERE user_id = ? AND created_at LIKE ?`
      )
      .get(userId, `${currentMonth}%`) as { count: number };

    // 알림 (진행 중 케이스)
    const activeConsults = db
      .prepare(
        `SELECT id, case_name, summary, created_at 
         FROM consults 
         WHERE user_id = ? AND status = 'active' 
         ORDER BY created_at DESC 
         LIMIT 5`
      )
      .all(userId) as Array<{
      id: string;
      case_name: string;
      summary: string;
      created_at: string;
    }>;

    // 알림 카드 생성 (시효 만료 등)
    const notifications = activeConsults.map((c) => {
      const createdAt = new Date(c.created_at);
      const daysSince = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

      return {
        id: c.id,
        type: 'pending',
        message: `${c.case_name || '미분류 상담'} 진행 중`,
        detail: c.summary || '',
        daysSince,
      };
    });

    res.json({
      recentConsults,
      notifications,
      usage: {
        current: monthlyUsage.count,
        limit: 50,
        period: currentMonth,
      },
      stats: {
        active: (db.prepare('SELECT COUNT(*) as count FROM consults WHERE user_id = ? AND status = "active"').get(userId) as { count: number }).count,
        completed: (db.prepare('SELECT COUNT(*) as count FROM consults WHERE user_id = ? AND status = "completed"').get(userId) as { count: number }).count,
        total: (db.prepare('SELECT COUNT(*) as count FROM consults WHERE user_id = ?').get(userId) as { count: number }).count,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: '대시보드 데이터를 불러올 수 없습니다.' });
  }
});

// GET /api/references
router.get('/references', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const db = getDB();
    const userId = req.user!.userId;

    const references = db
      .prepare(
        `SELECT r.id, r.title, r.case_type, r.summary, r.created_at, c.status
         FROM references_lib r
         JOIN consults c ON r.consult_id = c.id
         WHERE c.user_id = ?
         ORDER BY r.created_at DESC`
      )
      .all(userId);

    res.json({ references });
  } catch (error) {
    console.error('References error:', error);
    res.status(500).json({ error: '레퍼런스를 불러올 수 없습니다.' });
  }
});

export default router;
