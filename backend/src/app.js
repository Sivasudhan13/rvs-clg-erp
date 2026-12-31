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
import portalResourceRoutes from './routes/portalResource.routes.js';
import timetableGeneratorRoutes from './routes/timetableGenerator.routes.js';
import wave1Routes from './routes/wave1.routes.js';
import adminExtrasRoutes from './routes/adminExtras.routes.js';
import admissionAccountsRoutes from './routes/admissionAccounts.routes.js';
import placementRoutes from './routes/placement.routes.js';
import coeRoutes from './routes/coe.routes.js';
import phaseARoutes from './routes/phaseA.routes.js';
import phaseERoutes from './routes/phaseE.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse proxy (Render / Vercel / Nginx) for rate limiting & secure cookies
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS — allow credentials from frontend (supports comma-separated origins)
const allowedOrigins = FRONTEND_URL.split(',').map((u) => u.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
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
app.use('/api/portal', portalResourceRoutes);
app.use('/api/timetable-generator', timetableGeneratorRoutes);
app.use('/api', wave1Routes);
app.use('/api', adminExtrasRoutes);
app.use('/api', admissionAccountsRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api/coe', coeRoutes);
app.use('/api/phase-a', phaseARoutes);
app.use('/api/phase-e', phaseERoutes);

// 404 handler for unmatched routes
app.use(notFound);

// Global error handler (must be last, 4-arg)
app.use(errorHandler);

export default app;
