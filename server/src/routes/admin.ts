import { Router } from 'express';
import { store } from '../store';
import { requireAdmin, type AuthedRequest } from '../middleware/auth';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/stats', (_req: AuthedRequest, res) => {
  const users = [...store.users.values()];
  const tasks = [...store.tasks.values()].filter((t) => !t.deletedAt);
  const sessions = store.sessions.size;
  const aiToday = [...store.aiUsage.values()].filter((u) => u.day === new Date().toISOString().slice(0, 10));
  const aiCallsToday = aiToday.reduce((s, u) => s + u.count, 0);

  res.json({
    users: users.length,
    proUsers: users.filter((u) => u.isPro).length,
    tasks: tasks.length,
    activeSessions: sessions,
    aiCallsToday,
  });
});

adminRouter.get('/users', (_req: AuthedRequest, res) => {
  const items = [...store.users.values()].map((u) => ({
    id: u.id,
    phone: u.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
    isPro: u.isPro,
    proExpiresAt: u.proExpiresAt,
    role: u.role,
    createdAt: u.createdAt,
  }));
  res.json({ items });
});

adminRouter.get('/ai-usage', (_req: AuthedRequest, res) => {
  const items = [...store.aiUsage.values()];
  res.json({ items });
});
