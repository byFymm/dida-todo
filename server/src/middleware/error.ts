import type { NextFunction, Request, Response } from 'express';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // eslint-disable-next-line no-console
  console.error(err);
  if (err && typeof err === 'object' && 'name' in err && (err as { name: string }).name === 'ZodError') {
    res.status(400).json({ error: 'validation_error', details: err });
    return;
  }
  const message = err instanceof Error ? err.message : 'internal_error';
  res.status(500).json({ error: 'internal_error', message });
}
