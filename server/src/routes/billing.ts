import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store';
import { requireAuth, type AuthedRequest } from '../middleware/auth';

export const billingRouter = Router();
billingRouter.use(requireAuth);

billingRouter.get('/entitlement', (req: AuthedRequest, res) => {
  const u = req.user!;
  res.json({
    isPro: u.isPro,
    proExpiresAt: u.proExpiresAt,
    plan: u.isPro ? 'pro' : 'free',
    features: {
      aiDailyQuota: u.isPro ? Number(process.env.AI_DAILY_QUOTA || 5) * 20 : Number(process.env.AI_DAILY_QUOTA || 5),
      longStats: u.isPro,
      kanban: u.isPro,
    },
  });
});

/** 开发用：模拟开通 Pro（生产接支付回调） */
billingRouter.post('/dev/activate-pro', (req: AuthedRequest, res) => {
  if (process.env.NODE_ENV === 'production') {
    res.status(403).json({ error: 'forbidden' });
    return;
  }
  const body = z.object({ days: z.number().int().positive().optional() }).parse(req.body || {});
  const u = req.user!;
  u.isPro = true;
  const days = body.days || 30;
  const exp = new Date();
  exp.setDate(exp.getDate() + days);
  u.proExpiresAt = exp.toISOString();
  store.users.set(u.id, u);
  res.json({ ok: true, isPro: true, proExpiresAt: u.proExpiresAt });
});
