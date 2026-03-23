import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDB } from '../services/database';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// POST /api/auth/login
router.post('/login', (req: Request, res: Response) => {
  try {
    const { orgName, userName, password } = req.body;

    if (!orgName || !userName || !password) {
      return res.status(400).json({ error: '기관명, 직원명, 비밀번호를 모두 입력해주세요.' });
    }

    const db = getDB();
    const user = db.prepare('SELECT * FROM users WHERE user_name = ? AND org_name = ?').get(userName, orgName) as
      | {
          id: string;
          org_name: string;
          user_name: string;
          password_hash: string;
        }
      | undefined;

    if (!user) {
      // 새 사용자 자동 등록 (데모용)
      const hashedPassword = bcrypt.hashSync(password, 10);
      const newUserId = uuidv4();
      db.prepare('INSERT INTO users (id, org_name, user_name, password_hash) VALUES (?, ?, ?, ?)').run(
        newUserId,
        orgName,
        userName,
        hashedPassword
      );

      const token = jwt.sign(
        { userId: newUserId, orgName, userName },
        process.env.JWT_SECRET || 'dev-secret-key',
        { expiresIn: '24h' }
      );

      return res.json({
        token,
        user: { id: newUserId, orgName, userName },
      });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: '비밀번호가 올바르지 않습니다.' });
    }

    const token = jwt.sign(
      { userId: user.id, orgName: user.org_name, userName: user.user_name },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: { id: user.id, orgName: user.org_name, userName: user.user_name },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// POST /api/auth/register
router.post('/register', (req: Request, res: Response) => {
  try {
    const { orgName, userName, password } = req.body;

    const db = getDB();
    const existing = db.prepare('SELECT id FROM users WHERE user_name = ? AND org_name = ?').get(userName, orgName);

    if (existing) {
      return res.status(409).json({ error: '이미 등록된 사용자입니다.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = uuidv4();

    db.prepare('INSERT INTO users (id, org_name, user_name, password_hash) VALUES (?, ?, ?, ?)').run(
      userId,
      orgName,
      userName,
      hashedPassword
    );

    const token = jwt.sign(
      { userId, orgName, userName },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({ token, user: { id: userId, orgName, userName } });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

export default router;
