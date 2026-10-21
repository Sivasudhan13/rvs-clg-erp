import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

import { FRONTEND_URL, NODE_ENV } from './config/env.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import departmentRoutes from './routes/department.routes.js';
import academicsRoutes from './routes/academics.routes.js';
import auditLogRoutes from './routes/auditLog.routes.js';
import academicYearRoutes from './routes/academicYear.routes.js';
import regulationRoutes from './routes/regulation.routes.js';
import programRoutes from './routes/program.routes.js';
import batchRoutes from './routes/batch.routes.js';
import courseRoutes from './routes/course.routes.js';
import programCourseRoutes from './routes/programCourse.routes.js';
import sectionRoutes from './routes/section.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security headers
app.use(helmet());

// CORS — allow credentials from frontend
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// HTTP request logging in development
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Rate limiting on all API routes
app.use('/api', generalLimiter);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service is healthy',
    timestamp: new Date(),
    env: NODE_ENV,
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/academics', academicsRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/academic-years', academicYearRoutes);
app.use('/api/regulations', regulationRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/program-courses', programCourseRoutes);
app.use('/api/sections', sectionRoutes);

// 404 handler for unmatched routes
app.use(notFound);

// Global error handler (must be last, 4-arg)
app.use(errorHandler);

export default app;
