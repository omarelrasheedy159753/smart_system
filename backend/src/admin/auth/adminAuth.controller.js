// admin/auth/adminAuth.controller.js — HTTP handlers for /api/admin/auth
import { ADMIN_COOKIE } from '../middleware/admin.middleware.js';
import * as service from './adminAuth.service.js';

const COOKIE_BASE = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' };

export async function login(req, res, next) {
  try {
    const { token, admin } = await service.login(req.body);
    res.cookie(ADMIN_COOKIE, token, { ...COOKIE_BASE, maxAge: 24 * 60 * 60 * 1000 });
    res.json({ success: true, message: 'Logged in successfully.', admin });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    res.json({ success: true, admin: await service.getAdmin(req.admin.id) });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  res.clearCookie(ADMIN_COOKIE, COOKIE_BASE);
  res.json({ success: true, message: 'Logged out successfully.' });
}
