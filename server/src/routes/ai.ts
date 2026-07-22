import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import { decomposeTask } from '../services/decompose';

export const aiRouter = Router();
aiRouter.use(requireAuth);

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getUsage(userId: string) {
  const key = `${userId}:${todayKey()}`;
  let u = store.aiUsage.get(key);
  if (!u) {
    u = { userId, day: todayKey(), count: 0 };
    store.aiUsage.set(key, u);
  }
  return u;
}

function quotaLimit(user: { isPro: boolean }) {
  const base = Number(process.env.AI_DAILY_QUOTA || 5);
  return user.isPro ? base * 20 : base;
}

aiRouter.get('/quota', (req: AuthedRequest, res) => {
  const u = req.user!;
  const usage = getUsage(u.id);
  const limit = quotaLimit(u);
  res.json({
    day: usage.day,
    used: usage.count,
    limit,
    remaining: Math.max(0, limit - usage.count),
  });
});

aiRouter.post('/decompose', async (req: AuthedRequest, res) => {
  const body = z
    .object({
      title: z.string().min(1).max(200),
      notes: z.string().max(2000).optional(),
      mode: z.enum(['normal', 'finer', 'coarser']).optional(),
    })
    .parse(req.body);

  const u = req.user!;
  const usage = getUsage(u.id);
  const limit = quotaLimit(u);
  if (usage.count >= limit) {
    res.status(402).json({
      error: 'quota_exceeded',
      message: '今日 AI 次数已用完',
      used: usage.count,
      limit,
    });
    return;
  }

  try {
    const steps = await decomposeTask(body.title, body.notes || '', body.mode || 'normal');
    usage.count += 1;
    store.aiUsage.set(`${u.id}:${todayKey()}`, usage);
    res.json({
      steps,
      quota: { used: usage.count, limit, remaining: Math.max(0, limit - usage.count) },
      source: process.env.LLM_API_KEY ? 'llm' : 'heuristic',
    });
  } catch (e) {
    // 失败不扣次
    res.status(503).json({
      error: 'ai_unavailable',
      message: e instanceof Error ? e.message : 'AI 暂时不可用',
    });
  }
});
