import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import authRoutes from './routes/auth';
import checkinRoutes from './routes/checkin';
import userRoutes from './routes/user';

const app = express();
const PORT = process.env.PORT || 3003;

// 数据库连接
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:Tencent2025@localhost:5432/genie?schema=public',
});

// 初始化数据库
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS dc_users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      nickname VARCHAR(50),
      avatar VARCHAR(10) DEFAULT '💀',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS dc_checkins (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES dc_users(id),
      checkin_date DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, checkin_date)
    );

    CREATE INDEX IF NOT EXISTS idx_dc_checkins_user_id ON dc_checkins(user_id);
    CREATE INDEX IF NOT EXISTS idx_dc_checkins_date ON dc_checkins(checkin_date);
  `);
  console.log('📦 数据库初始化完成');
}

initDb();

// 中间件
app.use(cors());
app.use(helmet());
app.use(express.json());

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/user', userRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`🪦 死了吗 API 运行在端口 ${PORT}`);
});

export default app;
