// employee/auth/employeeAuth.controller.js — HTTP handlers for /api/employee/auth
import { EMPLOYEE_COOKIE } from '../middleware/employee.middleware.js';
import * as service from './employeeAuth.service.js';

const cookie = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };

export async function login(req, res, next) {
  try {
    const { token, employee } = await service.login(req.body);
    res.cookie(EMPLOYEE_COOKIE, token, { ...cookie, maxAge: 86400000 }).json({ success: true, employee });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  res.clearCookie(EMPLOYEE_COOKIE, cookie).json({ success: true });
}

export function me(req, res) {
  res.json({ success: true, employee: req.employee });
}
