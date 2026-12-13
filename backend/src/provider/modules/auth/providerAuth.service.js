// modules/provider-auth/providerAuth.service.js — provider login
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import * as repo from './providerAuth.repository.js';

const INVALID = 'Invalid email or password.';

export async function loginProvider({ email, password } = {}) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const provider = await repo.findProviderByEmail(email.trim());
  // Same message for unknown email, missing password and wrong password
  if (!provider || !provider.password_hash) {
    throw new AppError(INVALID, 401);
  }

  const match = await bcrypt.compare(password, provider.password_hash);
  if (!match) {
    throw new AppError(INVALID, 401);
  }

  const { password_hash: _hash, ...providerData } = provider;
  const token = jwt.sign(
    { id: provider.provider_id, email: provider.email, role: 'provider' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  return { provider: providerData, token };
}

export async function getCurrentProvider(providerId) {
  const provider = await repo.findProviderById(providerId);
  if (!provider) {
    throw new AppError('Provider not found.', 404);
  }
  return provider;
}
