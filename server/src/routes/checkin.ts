import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../index';
import { v4 as uuidv4 } from 'uuid';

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

// 签到
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const userId = req.userId!;

    // 检查今天是否已签到
    const existing = await pool.query(
      'SELECT * FROM dc_checkins WHERE user_id = $1 AND checkin_date = $2',
      [userId, today]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: '今天已经签到过了', alreadyChecked: true });
    }

    // 创建签到记录
    const id = uuidv4();
    await pool.query(
      'INSERT INTO dc_checkins (id, user_id, checkin_date) VALUES ($1, $2, $3)',
      [id, userId, today]
    );

    // 获取统计数据
    const stats = await getStats(userId);

    res.json({
      message: '签到成功！你今天还活着',
      stats,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '签到失败' });
  }
});

// 获取签到状态
router.get('/status', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const userId = req.userId!;

    const todayCheckin = await pool.query(
      'SELECT * FROM dc_checkins WHERE user_id = $1 AND checkin_date = $2',
      [userId, today]
    );

    const stats = await getStats(userId);
    const calendar = await getCalendar(userId);

    res.json({
      todayChecked: todayCheckin.rows.length > 0,
      stats,
      calendar,
    });
  } catch (error) {
    res.status(500).json({ error: '获取状态失败' });
  }
});

// 获取签到历史
router.get('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const result = await pool.query(
      `SELECT checkin_date, created_at FROM dc_checkins WHERE user_id = $1 ORDER BY checkin_date DESC LIMIT 365`,
      [userId]
    );

    res.json({ records: result.rows });
  } catch (error) {
    res.status(500).json({ error: '获取历史失败' });
  }
});

// 获取统计数据
async function getStats(userId: string) {
  // 总签到天数
  const totalResult = await pool.query(
    'SELECT COUNT(*) as count FROM dc_checkins WHERE user_id = $1',
    [userId]
  );
  const totalDays = parseInt(totalResult.rows[0].count);

  // 获取所有签到记录
  const recordsResult = await pool.query(
    'SELECT checkin_date FROM dc_checkins WHERE user_id = $1 ORDER BY checkin_date DESC',
    [userId]
  );
  const records = recordsResult.rows;

  // 连续签到天数
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < records.length; i++) {
    const checkDate = new Date(records[i].checkin_date);
    checkDate.setHours(0, 0, 0, 0);
    
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);
    
    if (checkDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else {
      break;
    }
  }

  // 最长连续签到
  let maxStreak = 0;
  let currentStreak = 0;
  const allRecordsResult = await pool.query(
    'SELECT checkin_date FROM dc_checkins WHERE user_id = $1 ORDER BY checkin_date ASC',
    [userId]
  );
  const allRecords = allRecordsResult.rows;

  for (let i = 0; i < allRecords.length; i++) {
    if (i === 0) {
      currentStreak = 1;
    } else {
      const prev = new Date(allRecords[i - 1].checkin_date);
      const curr = new Date(allRecords[i].checkin_date);
      const diffDays = Math.floor((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    }
    maxStreak = Math.max(maxStreak, currentStreak);
  }

  // 存活率
  const userResult = await pool.query('SELECT created_at FROM dc_users WHERE id = $1', [userId]);
  const registeredDate = new Date(userResult.rows[0].created_at);
  const daysSinceRegistered = Math.floor((today.getTime() - registeredDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const survivalRate = daysSinceRegistered > 0 ? ((totalDays / daysSinceRegistered) * 100).toFixed(1) : '0';

  return {
    totalDays,
    streak,
    maxStreak,
    survivalRate,
  };
}

// 获取日历数据
async function getCalendar(userId: string) {
  const year = new Date().getFullYear();
  const result = await pool.query(
    `SELECT checkin_date FROM dc_checkins WHERE user_id = $1 AND EXTRACT(YEAR FROM checkin_date) = $2`,
    [userId, year]
  );
  return result.rows.map((r: any) => r.checkin_date.toISOString().split('T')[0]);
}

export default router;
