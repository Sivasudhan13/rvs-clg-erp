import app from './app.js';
import connectDB from './config/database.js';
import { PORT, NODE_ENV } from './config/env.js';

async function startServer() {
  // Connect to MongoDB (non-blocking — server starts even if DB is unreachable)
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`[Server] College ERP backend running on port ${PORT} (${NODE_ENV})`);
    console.log(`[Server] Health check: http://localhost:${PORT}/api/health`);
  });

  // Graceful shutdown handlers
  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        const mongoose = await import('mongoose');
        await mongoose.default.connection.close();
        console.log('[Server] MongoDB connection closed.');
      } catch (err) {
        console.error('[Server] Error closing MongoDB:', err.message);
      }
      console.log('[Server] Server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('[Server] Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('[Server] Uncaught Exception:', err.message);
    process.exit(1);
  });
}

startServer();
