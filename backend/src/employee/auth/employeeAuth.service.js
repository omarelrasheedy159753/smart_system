// employee/auth/employeeAuth.service.js — employee login
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/middleware/error.middleware.js';
import { findEmployee } from './employeeAuth.repository.js';

export async function login(body) {
  const { email, password } = body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }
  const account = await findEmployee(null, { email: email.trim(), password: true });
  if (!account || !await bcrypt.compare(password, account.password_hash)) throw new AppError('Invalid email or password.', 401);
  const { password_hash: _hash, ...employee } = account;
  const token = jwt.sign({ id: employee.employee_id, provider_id: employee.provider_id, role: 'employee' }, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { token, employee };
}
