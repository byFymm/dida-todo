import { Router } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { store } from '../store';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import type { Priority, Task } from '../types';

export const tasksRouter = Router();

const priorityZ = z.enum(['none', 'low', 'medium', 'high']);

tasksRouter.use(requireAuth);

tasksRouter.get('/', (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const items = [...store.tasks.values()]
    .filter((t) => t.userId === userId && !t.deletedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  res.json({ items });
});

tasksRouter.post('/', (req: AuthedRequest, res) => {
  const body = z
    .object({
      title: z.string().min(1).max(200),
      notes: z.string().max(5000).optional(),
      dueAt: z.string().nullable().optional(),
      priority: priorityZ.optional(),
      listId: z.string().optional(),
      estimateMinutes: z.number().int().positive().nullable().optional(),
    })
    .parse(req.body);

  const userId = req.user!.id;
  const inbox = store.ensureInbox(userId);
  const now = new Date().toISOString();
  const task: Task = {
    id: `task_${nanoid(12)}`,
    userId,
    listId: body.listId || inbox.id,
    title: body.title.trim(),
    notes: body.notes || '',
    dueAt: body.dueAt ?? null,
    priority: (body.priority || 'none') as Priority,
    completed: false,
    deletedAt: null,
    estimateMinutes: body.estimateMinutes ?? null,
    subtasks: [],
    createdAt: now,
    updatedAt: now,
  };
  store.tasks.set(task.id, task);
  res.status(201).json(task);
});

tasksRouter.patch('/:id', (req: AuthedRequest, res) => {
  const task = store.tasks.get(req.params.id);
  if (!task || task.userId !== req.user!.id || task.deletedAt) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  const body = z
    .object({
      title: z.string().min(1).max(200).optional(),
      notes: z.string().max(5000).optional(),
      dueAt: z.string().nullable().optional(),
      priority: priorityZ.optional(),
      completed: z.boolean().optional(),
      estimateMinutes: z.number().int().positive().nullable().optional(),
      subtasks: z
        .array(
          z.object({
            id: z.string().optional(),
            title: z.string().min(1),
            completed: z.boolean().optional(),
            estimateMinutes: z.number().int().positive().nullable().optional(),
          }),
        )
        .optional(),
    })
    .parse(req.body);

  if (body.title !== undefined) task.title = body.title.trim();
  if (body.notes !== undefined) task.notes = body.notes;
  if (body.dueAt !== undefined) task.dueAt = body.dueAt;
  if (body.priority !== undefined) task.priority = body.priority;
  if (body.completed !== undefined) task.completed = body.completed;
  if (body.estimateMinutes !== undefined) task.estimateMinutes = body.estimateMinutes;
  if (body.subtasks !== undefined) {
    task.subtasks = body.subtasks.map((s) => ({
      id: s.id || `sub_${nanoid(8)}`,
      title: s.title,
      completed: s.completed ?? false,
      estimateMinutes: s.estimateMinutes ?? null,
    }));
  }
  task.updatedAt = new Date().toISOString();
  store.tasks.set(task.id, task);
  res.json(task);
});

tasksRouter.delete('/:id', (req: AuthedRequest, res) => {
  const task = store.tasks.get(req.params.id);
  if (!task || task.userId !== req.user!.id) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  task.deletedAt = new Date().toISOString();
  task.updatedAt = task.deletedAt;
  store.tasks.set(task.id, task);
  res.json({ ok: true });
});
