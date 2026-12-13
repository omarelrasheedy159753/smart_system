
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../shared/middleware/error.middleware.js';
import { detectType } from '../../../shared/modules/issue-images/issueImages.js';
import { normalizeNationalId } from '../../../shared/utils/nationalId.js';
import * as repo from './auth.repository.js';

const SALT_ROUNDS = 12;
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' };

const str = (v) => (typeof v === 'string' ? v.trim() : '');

// New citizens are saved as 'pending' with their national ID scan; they cannot log in until approved
export async function registerCitizen(input, idFile) {
  const full_name = str(input.full_name);
  const email = str(input.email).toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';
  const unit_number = str(input.unit_number);
  const phone = str(input.phone);
  const national_id_number = normalizeNationalId(input.national_id_number);

  if (!full_name || !email || !password) {
    throw new AppError('Full name, email and password are required.', 400);
  }
  if (full_name.length < 3 || full_name.length > 150) {
    throw new AppError('Full name must be 3 to 150 characters.', 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  // Password requirements (min 8 chars, uppercase, lowercase, number, special char)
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

  if (!/^\d{14}$/.test(national_id_number)) {
    throw new AppError('Enter your 14-digit national ID number.', 400);
  }
  if (!unit_number || unit_number.length > 50) {
    throw new AppError('Enter your unit number (up to 50 characters).', 400);
  }
  if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
    throw new AppError('Enter a valid phone number.', 400);
  }

  if (!idFile) {
    throw new AppError('Upload a photo or scan of your national ID.', 400);
  }
  const ext = detectType(idFile.buffer);
  if (!ext) {
    throw new AppError('The national ID file must be a JPG, PNG, WEBP or PDF.', 400);
  }

  const existing = await repo.findCitizenByEmail(email);
  if (existing && existing.account_status !== 'rejected') {
    throw new AppError(existing.account_status === 'pending'
      ? 'A registration with this email is already waiting for approval.'
      : 'An account with this email already exists.', 409);
  }
  if (await repo.nationalIdInUse(national_id_number)) {
    throw new AppError('An account with this national ID number already exists or is waiting for approval.', 409);
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  return repo.createPendingCitizen({
    full_name, email, password_hash, unit_number, phone, national_id_number,
    replaceRejectedId: existing?.citizen_id ?? null,
  }, {
    buffer: idFile.buffer,
    ext,
    mime: MIME[ext],
    originalName: (idFile.originalname || `national-id.${ext}`).slice(0, 200),
  });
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

  // Only tell the account state after the password was proven correct
  if (citizen.account_status === 'pending') {
    throw new AppError('Your account is waiting for approval. The city administration is checking your national ID and unit details — we will e-mail you as soon as it is approved.', 403, { account_status: 'pending' });
  }
  if (citizen.account_status === 'rejected') {
    throw new AppError(`Your registration was not approved${citizen.rejection_reason ? `: ${citizen.rejection_reason}` : '.'} You can register again with corrected details.`, 403, { account_status: 'rejected' });
  }

  const token = signToken(citizen.citizen_id, citizen.email);

  const { password_hash, rejection_reason, ...citizenData } = citizen;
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
