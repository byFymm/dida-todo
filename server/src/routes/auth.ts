import { Router } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { store } from '../store';
import { requireAuth, type AuthedRequest } from '../middleware/auth';

export const authRouter = Router();

const phoneSchema = z.object({
  phone: z.string().regex(/^1\d{10}$/, '手机号需为 11 位国内号'),
});

authRouter.post('/otp/send', (req, res) => {
  const { phone } = phoneSchema.parse(req.body);
  const code = process.env.DEV_FIXED_OTP || String(Math.floor(100000 + Math.random() * 900000));
  store.otps.set(phone, { code, expiresAt: Date.now() + 10 * 60 * 1000 });
  // 开发环境回显验证码，生产只发短信
  res.json({
    ok: true,
    message: '验证码已发送',
    devCode: process.env.NODE_ENV === 'production' ? undefined : code,
  });
});

authRouter.post('/otp/verify', (req, res) => {
  const body = phoneSchema
    .extend({
      code: z.string().min(4).max(8),
      deviceId: z.string().optional(),
    })
    .parse(req.body);

  const record = store.otps.get(body.phone);
  const fixed = process.env.DEV_FIXED_OTP;
  const ok =
    (record && record.code === body.code && record.expiresAt > Date.now()) ||
    (fixed && body.code === fixed);

  if (!ok) {
    res.status(400).json({ error: 'invalid_otp', message: '验证码错误或已过期' });
    return;
  }

  let userId = store.usersByPhone.get(body.phone);
  let user = userId ? store.users.get(userId) : undefined;
  if (!user) {
    user = store.createUser(body.phone);
  }
  store.ensureInbox(user.id);

  const token = `tok_${nanoid(24)}`;
  store.sessions.set(token, {
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  });
  store.otps.delete(body.phone);

  res.json({
    token,
    user: {
      id: user.id,
      phone: user.phone,
      isPro: user.isPro,
      role: user.role,
    },
  });
});

authRouter.get('/me', requireAuth, (req: AuthedRequest, res) => {
  const u = req.user!;
  res.json({
    id: u.id,
    phone: u.phone,
    isPro: u.isPro,
    proExpiresAt: u.proExpiresAt,
    role: u.role,
    createdAt: u.createdAt,
  });
});

authRouter.post('/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.token) store.sessions.delete(req.token);
  res.json({ ok: true });
});
