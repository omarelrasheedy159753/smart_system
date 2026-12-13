// modules/provider-auth/providerAuth.controller.js — sets and clears the provider cookie
import * as providerAuthService from './providerAuth.service.js';
import { PROVIDER_COOKIE } from '../../middleware/provider.middleware.js';

const COOKIE_BASE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

// POST /api/provider/auth/login
export async function login(req, res, next) {
  try {
    const { provider, token } = await providerAuthService.loginProvider(req.body);
    res.cookie(PROVIDER_COOKIE, token, { ...COOKIE_BASE, maxAge: 24 * 60 * 60 * 1000 });
    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      provider,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/provider/auth/me
export async function me(req, res, next) {
  try {
    const provider = await providerAuthService.getCurrentProvider(req.provider.id);
    res.status(200).json({ success: true, provider });
  } catch (err) {
    next(err);
  }
}

// POST /api/provider/auth/logout
export function logout(req, res) {
  res.clearCookie(PROVIDER_COOKIE, COOKIE_BASE);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
}
