
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../middleware/error.middleware.js';
import * as repo from './auth.repository.js';

const SALT_ROUNDS = 12;

export async function registerCitizen({ full_name, email, password, unit_number }) {
  if (!full_name || !email || !password) {
    throw new AppError('Full name, email and password are required.', 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  // 3. Password requirements (min 8 chars, uppercase, lowercase, number, special char)
  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400);
  }
  if (!/[A-Z]/.test(password)) {
    throw new AppError('Password must contain at least one uppercase letter (A-Z).', 400);
  }
  if (!/[a-z]/.test(password)) {
    throw new AppError('Password must contain at least one lowercase letter (a-z).', 400);
  }
  if (!/[0-9]/.test(password)) {
    throw new AppError('Password must contain at least one number (0-9).', 400);
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    throw new AppError('Password must contain at least one special character (e.g. %#!&$).', 400);
  }

  const existing = await repo.findCitizenByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const citizen = await repo.createCitizen({
    full_name: full_name.trim(),
    email: email.toLowerCase().trim(),
    password_hash,
    unit_number,
  });

  const token = signToken(citizen.citizen_id, citizen.email);

  return { citizen, token };
}

export async function loginCitizen({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const citizen = await repo.findCitizenByEmail(email.toLowerCase().trim());

  if (!citizen) {
    throw new AppError('Invalid email or password.', 401);
  }
  const passwordMatch = await bcrypt.compare(password, citizen.password_hash);
  if (!passwordMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(citizen.citizen_id, citizen.email);

  const { password_hash, ...citizenData } = citizen;
  return { citizen: citizenData, token };
}

export async function getCurrentCitizen(citizenId) {
  const citizen = await repo.findCitizenById(citizenId);
  if (!citizen) {
    throw new AppError('Citizen not found.', 404);
  }
  return citizen;
}

function signToken(id, email) {
  return jwt.sign(
    { id, email, role: 'citizen' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}
