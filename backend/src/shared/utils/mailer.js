// utils/mailer.js — sends account e-mails.
// With SMTP_HOST set, mail goes out through that server. Without it (development),
// each e-mail is saved as a .eml file in backend/outbox/ so it can be opened in any mail app.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const OUTBOX = path.resolve(process.env.MAIL_OUTBOX_DIR || fileURLToPath(new URL('../../../outbox', import.meta.url)));
const FROM = () => process.env.MAIL_FROM || 'CityConnect <no-reply@cityconnect.local>';
const PORTAL_URL = () => (process.env.CITIZEN_PORTAL_URL || process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

let transport;
function getTransport() {
  if (transport) return transport;
  transport = process.env.SMTP_HOST
    ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
    : nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' });
  return transport;
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Returns { delivered: 'smtp' | 'outbox', file? }
export async function sendMail({ to, subject, text, html }) {
  const info = await getTransport().sendMail({ from: FROM(), to, subject, text, html });
  if (process.env.SMTP_HOST) return { delivered: 'smtp' };
  await mkdir(OUTBOX, { recursive: true });
  const safe = to.replace(/[^a-z0-9@._-]/gi, '_');
  const file = path.join(OUTBOX, `${new Date().toISOString().replace(/[:.]/g, '-')}-${safe}.eml`);
  await writeFile(file, info.message);
  console.log(`[mail] ${subject} -> ${to} (saved to ${file})`);
  return { delivered: 'outbox', file };
}

function layout(heading, paragraphs, button) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
  <div style="background:#13223f;color:#fff;padding:18px 24px;border-radius:12px 12px 0 0;font-weight:bold">CityConnect</div>
  <div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <h2 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h2>
    ${paragraphs.map((p) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.5">${escapeHtml(p)}</p>`).join('')}
    ${button ? `<a href="${escapeHtml(button.href)}" style="display:inline-block;margin-top:8px;background:#2563eb;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:bold">${escapeHtml(button.label)}</a>` : ''}
  </div></div>`;
}

export function sendApprovalEmail(citizen) {
  const first = citizen.full_name.split(/\s+/)[0];
  const loginUrl = `${PORTAL_URL()}/login`;
  const lines = [
    `Hello ${first},`,
    'Good news: the city administration checked your national ID and residence details, and your CityConnect citizen account is now approved.',
    'You can sign in with the e-mail and password you chose when you registered.',
  ];
  return sendMail({
    to: citizen.email,
    subject: 'Your CityConnect account is approved',
    text: `${lines.join('\n\n')}\n\nSign in: ${loginUrl}\n\n— CityConnect`,
    html: layout('Your account is approved', lines, { href: loginUrl, label: 'Sign in to CityConnect' }),
  });
}

export function sendRejectionEmail(citizen, reason) {
  const first = citizen.full_name.split(/\s+/)[0];
  const lines = [
    `Hello ${first},`,
    'The city administration reviewed your CityConnect registration and could not approve it.',
    `Reason: ${reason}`,
    'You can register again with corrected details.',
  ];
  return sendMail({
    to: citizen.email,
    subject: 'Your CityConnect registration was not approved',
    text: `${lines.join('\n\n')}\n\n— CityConnect`,
    html: layout('Registration not approved', lines),
  });
}
