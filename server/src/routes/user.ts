import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../index';

const router = Router();

interface AuthRequest extends Request {
  userId?: string;
}

// 认证中间件
const authMiddleware = (req: AuthRequest, res: Response, next: Function) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: '请先登录' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ error: '无效的令牌' });
  }
};

// 获取用户信息
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, username, nickname, avatar, created_at FROM dc_users WHERE id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

// 更新用户信息
router.put('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { nickname, avatar } = req.body;
    
    await pool.query(
      'UPDATE dc_users SET nickname = $1, avatar = $2 WHERE id = $3',
      [nickname, avatar, req.userId]
    );

    const result = await pool.query(
      'SELECT id, username, nickname, avatar, created_at FROM dc_users WHERE id = $1',
      [req.userId]
    );

    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: '更新用户信息失败' });
  }
});

// 获取排行榜
router.get('/leaderboard', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id, u.username, u.nickname, u.avatar,
        COUNT(c.id) as total_days
      FROM dc_users u
      LEFT JOIN dc_checkins c ON u.id = c.user_id
      GROUP BY u.id
      ORDER BY total_days DESC
      LIMIT 100
    `);

    res.json({ leaderboard: result.rows });
  } catch (error) {
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

export default router;
