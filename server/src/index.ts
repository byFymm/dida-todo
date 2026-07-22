import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { authRouter } from './routes/auth';
import { tasksRouter } from './routes/tasks';
import { syncRouter } from './routes/sync';
import { aiRouter } from './routes/ai';
import { adminRouter } from './routes/admin';
import { billingRouter } from './routes/billing';
import { errorHandler } from './middleware/error';

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'focusa-server',
    version: '0.1.0',
    time: new Date().toISOString(),
  });
});

app.get('/api/v1', (_req, res) => {
  res.json({
    name: 'Focusa API',
    version: '0.1.0',
    endpoints: [
      'POST /api/v1/auth/otp/send',
      'POST /api/v1/auth/otp/verify',
      'GET  /api/v1/tasks',
      'POST /api/v1/tasks',
      'POST /api/v1/sync/push',
      'GET  /api/v1/sync/pull',
      'POST /api/v1/ai/decompose',
      'GET  /api/v1/billing/entitlement',
      'GET  /api/v1/admin/stats',
    ],
  });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/tasks', tasksRouter);
app.use('/api/v1/sync', syncRouter);
app.use('/api/v1/ai', aiRouter);
app.use('/api/v1/billing', billingRouter);
app.use('/api/v1/admin', adminRouter);

app.use(errorHandler);

app.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`Focusa API listening on http://${host}:${port}`);
});
