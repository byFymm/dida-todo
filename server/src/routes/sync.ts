import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import type { Priority, Task } from '../types';

export const syncRouter = Router();
syncRouter.use(requireAuth);

const taskZ = z.object({
  id: z.string(),
  listId: z.string(),
  title: z.string(),
  notes: z.string().optional(),
  dueAt: z.string().nullable().optional(),
  priority: z.enum(['none', 'low', 'medium', 'high']).optional(),
  completed: z.boolean().optional(),
  deletedAt: z.string().nullable().optional(),
  estimateMinutes: z.number().nullable().optional(),
  subtasks: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        completed: z.boolean().optional(),
        estimateMinutes: z.number().nullable().optional(),
      }),
    )
    .optional(),
  updatedAt: z.string(),
  createdAt: z.string().optional(),
});

/** 客户端出站：按 updatedAt LWW 合并 */
syncRouter.post('/push', (req: AuthedRequest, res) => {
  const body = z.object({ tasks: z.array(taskZ) }).parse(req.body);
  const userId = req.user!.id;
  let applied = 0;
  let skipped = 0;

  for (const incoming of body.tasks) {
    const existing = store.tasks.get(incoming.id);
    if (existing && existing.userId !== userId) {
      skipped += 1;
      continue;
    }
    if (existing && existing.updatedAt > incoming.updatedAt) {
      skipped += 1;
      continue;
    }
    const nowTask: Task = {
      id: incoming.id,
      userId,
      listId: incoming.listId,
      title: incoming.title,
      notes: incoming.notes || '',
      dueAt: incoming.dueAt ?? null,
      priority: (incoming.priority || 'none') as Priority,
      completed: incoming.completed ?? false,
      deletedAt: incoming.deletedAt ?? null,
      estimateMinutes: incoming.estimateMinutes ?? null,
      subtasks: (incoming.subtasks || []).map((s) => ({
        id: s.id,
        title: s.title,
        completed: s.completed ?? false,
        estimateMinutes: s.estimateMinutes ?? null,
      })),
      createdAt: incoming.createdAt || existing?.createdAt || incoming.updatedAt,
      updatedAt: incoming.updatedAt,
    };
    store.tasks.set(nowTask.id, nowTask);
    applied += 1;
  }

  res.json({ ok: true, applied, skipped });
});

/** 增量拉取：since 为 ISO 时间，返回 updatedAt > since 的任务 */
syncRouter.get('/pull', (req: AuthedRequest, res) => {
  const since = typeof req.query.since === 'string' ? req.query.since : '';
  const userId = req.user!.id;
  const items = [...store.tasks.values()].filter((t) => {
    if (t.userId !== userId) return false;
    if (!since) return true;
    return t.updatedAt > since;
  });
  const serverTime = new Date().toISOString();
  res.json({ items, serverTime });
});

/** 游客合并：上传本地快照，全部纳入当前用户（LWW） */
syncRouter.post('/merge', (req: AuthedRequest, res) => {
  const body = z.object({ tasks: z.array(taskZ) }).parse(req.body);
  // 复用 push 逻辑
  req.body = body;
  // 直接调用 push 处理
  let applied = 0;
  const userId = req.user!.id;
  for (const incoming of body.tasks) {
    const existing = store.tasks.get(incoming.id);
    if (existing && existing.userId !== userId && existing.userId) {
      // 改写归属到当前用户（游客合并场景）
    }
    if (existing && existing.userId === userId && existing.updatedAt > incoming.updatedAt) {
      continue;
    }
    store.tasks.set(incoming.id, {
      id: incoming.id,
      userId,
      listId: incoming.listId,
      title: incoming.title,
      notes: incoming.notes || '',
      dueAt: incoming.dueAt ?? null,
      priority: (incoming.priority || 'none') as Priority,
      completed: incoming.completed ?? false,
      deletedAt: incoming.deletedAt ?? null,
      estimateMinutes: incoming.estimateMinutes ?? null,
      subtasks: (incoming.subtasks || []).map((s) => ({
        id: s.id,
        title: s.title,
        completed: s.completed ?? false,
        estimateMinutes: s.estimateMinutes ?? null,
      })),
      createdAt: incoming.createdAt || incoming.updatedAt,
      updatedAt: incoming.updatedAt,
    });
    applied += 1;
  }
  const all = [...store.tasks.values()].filter((t) => t.userId === userId);
  res.json({ ok: true, applied, items: all });
});
