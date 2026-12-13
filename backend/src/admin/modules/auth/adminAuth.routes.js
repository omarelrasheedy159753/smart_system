// modules/admin-auth/adminAuth.routes.js — admin portal login (/api/admin/auth)
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../../../shared/config/db.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { authenticateAdmin, ADMIN_COOKIE } from '../../middleware/admin.middleware.js';

const COOKIE_BASE = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' };
const INVALID = 'Invalid email or password.';

async function findAdmin(column, value) {
  const { rows } = await pool.query(
    `SELECT admin_id, full_name, email, password_hash FROM admins WHERE ${column === 'email' ? 'lower(email) = lower($1)' : 'admin_id = $1'}`,
    [value]
  );
  return rows[0] || null;
}

const publicAdmin = ({ password_hash: _hash, ...admin }) => admin;

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      throw new AppError('Email and password are required.', 400);
    }
    const admin = await findAdmin('email', email.trim());
    // Same message for unknown email, missing password and wrong password
    if (!admin || !admin.password_hash || !(await bcrypt.compare(password, admin.password_hash))) {
      throw new AppError(INVALID, 401);
    }
    const token = jwt.sign({ id: admin.admin_id, email: admin.email, role: 'admin' }, process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    res.cookie(ADMIN_COOKIE, token, { ...COOKIE_BASE, maxAge: 24 * 60 * 60 * 1000 });
    res.json({ success: true, message: 'Logged in successfully.', admin: publicAdmin(admin) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticateAdmin, async (req, res, next) => {
  try {
    const admin = await findAdmin('id', req.admin.id);
    if (!admin) throw new AppError('Administrator not found.', 404);
    res.json({ success: true, admin: publicAdmin(admin) });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(ADMIN_COOKIE, COOKIE_BASE);
  res.json({ success: true, message: 'Logged out successfully.' });
});

export default router;
