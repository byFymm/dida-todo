import type { NextFunction, Request, Response } from 'express';
import { store } from '../store';
import type { User } from '../types';

export interface AuthedRequest extends Request {
  user?: User;
  token?: string;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    res.status(401).json({ error: 'unauthorized', message: '缺少 Authorization Bearer token' });
    return;
  }
  const session = store.sessions.get(token);
  if (!session) {
    res.status(401).json({ error: 'unauthorized', message: '登录已失效' });
    return;
  }
  const user = store.users.get(session.userId);
  if (!user) {
    res.status(401).json({ error: 'unauthorized', message: '用户不存在' });
    return;
  }
  req.user = user;
  req.token = token;
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({ error: 'forbidden', message: '需要管理员权限' });
      return;
    }
    next();
  });
}
