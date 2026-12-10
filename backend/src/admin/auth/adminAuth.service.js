// admin/auth/adminAuth.service.js — admin login
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';
import * as repo from './adminAuth.repository.js';

const INVALID = 'Invalid email or password.';

const publicAdmin = ({ password_hash: _hash, ...admin }) => admin;

export async function login(body) {
  const { email, password } = body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }
  const admin = await repo.findByEmail(email.trim());
  // Same message for unknown email, missing password and wrong password
  if (!admin || !admin.password_hash || !(await bcrypt.compare(password, admin.password_hash))) {
    throw new AppError(INVALID, 401);
  }
  const token = jwt.sign({ id: admin.admin_id, email: admin.email, role: 'admin' }, process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  return { token, admin: publicAdmin(admin) };
}

export async function getAdmin(id) {
  const admin = await repo.findById(id);
  if (!admin) throw new AppError('Administrator not found.', 404);
  return publicAdmin(admin);
}
