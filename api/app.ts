/**
 * This is a API server
 */

import express, { type Request, type Response, type NextFunction }  from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import eventsRoutes from './routes/events.js';
import commentsRoutes from './routes/comments.js';
import wishesRoutes from './routes/wishes.js';
import pollsRoutes from './routes/polls.js';
import postersRoutes from './routes/posters.js';

import uploadRoutes from './routes/upload.js';

// for esm mode
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// load env
dotenv.config();


const app: express.Application = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务 - 提供上传文件的访问
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/wishes', wishesRoutes);
app.use('/api/polls', pollsRoutes);
app.use('/api/posters', postersRoutes);

app.use('/api/upload', uploadRoutes);

/**
 * health
 */
app.use('/api/health', (req: Request, res: Response, next: NextFunction): void => {
  res.status(200).json({
    success: true,
    message: 'ok'
  });
});

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error'
  });
});

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found'
  });
});

export default app;