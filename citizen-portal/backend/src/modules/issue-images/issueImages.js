// modules/issue-images/issueImages.js — photos/files attached to citizen issue reports
// Files are stored on disk with random names and only served through logged-in routes.
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, writeFile, unlink, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import pool from '../../config/db.js';
import { AppError } from '../../middleware/error.middleware.js';

export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const DEFAULT_DIR = fileURLToPath(new URL('../../../uploads', import.meta.url));
export const uploadRoot = () => path.resolve(process.env.UPLOAD_DIR || DEFAULT_DIR);

const TYPES = {
  jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf',
};

// Decide the type from the file's first bytes, never from its name
export function detectType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (buffer.toString('ascii', 0, 5) === '%PDF-') return 'pdf';
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: MAX_FILES, fields: 20, fieldSize: 20000 },
}).array('photos', MAX_FILES);

// Multer with readable error messages
export function acceptIssueFiles(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const messages = {
        LIMIT_FILE_SIZE: 'Each file must be 10 MB or smaller.',
        LIMIT_FILE_COUNT: `You can attach up to ${MAX_FILES} files.`,
        LIMIT_UNEXPECTED_FILE: `You can attach up to ${MAX_FILES} files.`,
      };
      return next(new AppError(messages[err.code] || 'The upload could not be read.', 400));
    }
    next(err);
  });
}

// Checks every file before anything is saved; returns [{ buffer, ext }]
export function checkFiles(files = []) {
  if (files.length > MAX_FILES) throw new AppError(`You can attach up to ${MAX_FILES} files.`, 400);
  return files.map((file) => {
    const ext = detectType(file.buffer);
    if (!ext) throw new AppError(`"${file.originalname}" is not a JPG, PNG, WEBP or PDF file.`, 400);
    return { buffer: file.buffer, ext };
  });
}

// Writes the files and records them in issue_images (inside the caller's transaction).
// Returns the written paths so the caller can remove them if the transaction fails.
export async function storeFiles(client, issueId, files) {
  const dir = path.join(uploadRoot(), 'issues');
  await mkdir(dir, { recursive: true });
  const written = [];
  try {
    for (const file of files) {
      const name = `issues/${randomUUID()}.${file.ext}`;
      const full = path.join(uploadRoot(), name);
      await writeFile(full, file.buffer, { flag: 'wx' });
      written.push(full);
      await client.query('INSERT INTO issue_images (issue_id, image_url) VALUES ($1, $2)', [issueId, name]);
    }
  } catch (err) {
    await removeFiles(written);
    throw err;
  }
  return written;
}

export async function removeFiles(paths) {
  await Promise.all(paths.map((p) => unlink(p).catch(() => {})));
}

// SQL fragment: the issue's files as [{ image_id, kind }]; `alias` is the issues table alias
export const imagesJson = (alias) => `COALESCE((
  SELECT json_agg(json_build_object('image_id', im.image_id,
    'kind', CASE WHEN im.image_url LIKE '%.pdf' THEN 'pdf' ELSE 'image' END) ORDER BY im.image_id)
  FROM issue_images im WHERE im.issue_id = ${alias}.issue_id
), '[]')`;

// Streams one file after the caller has checked access to the issue
export async function sendIssueFile(res, issueId, imageIdValue) {
  const imageId = Number(imageIdValue);
  if (!Number.isInteger(imageId) || imageId <= 0 || imageId > 2147483647) throw new AppError('File not found.', 404);
  const { rows } = await pool.query('SELECT image_url FROM issue_images WHERE image_id = $1 AND issue_id = $2', [imageId, issueId]);
  await streamStored(res, rows[0]?.image_url, `issue-${issueId}-${imageId}`);
}

// ---------- task completion evidence (photos an employee adds when marking a task done) ----------

// Same checks as issue files, but evidence must be a photo (no PDFs)
export function checkEvidence(files = []) {
  const checked = checkFiles(files);
  checked.forEach((file, i) => {
    if (file.ext === 'pdf') throw new AppError(`"${files[i].originalname}" is not a JPG, PNG or WEBP photo.`, 400);
  });
  return checked;
}

// Writes the photos and records them in task_evidence (inside the caller's transaction).
// Returns the written paths so the caller can remove them if the transaction fails.
export async function storeEvidence(client, taskId, employeeId, files) {
  await mkdir(path.join(uploadRoot(), 'evidence'), { recursive: true });
  const written = [];
  try {
    for (const file of files) {
      const name = `evidence/${randomUUID()}.${file.ext}`;
      const full = path.join(uploadRoot(), name);
      await writeFile(full, file.buffer, { flag: 'wx' });
      written.push(full);
      await client.query('INSERT INTO task_evidence (task_id, employee_id, file_url) VALUES ($1, $2, $3)', [taskId, employeeId, name]);
    }
  } catch (err) {
    await removeFiles(written);
    throw err;
  }
  return written;
}

// SQL fragment: the task's evidence as [{ image_id, kind, created_at }]; `alias` is the employee_tasks alias
export const evidenceJson = (alias) => `COALESCE((
  SELECT json_agg(json_build_object('image_id', ev.evidence_id, 'kind', 'image', 'created_at', ev.created_at)
    ORDER BY ev.evidence_id)
  FROM task_evidence ev WHERE ev.task_id = ${alias}.task_id
), '[]')`;

// Streams one evidence photo after the caller has checked access to the task
export async function sendEvidenceFile(res, taskId, evidenceIdValue) {
  const evidenceId = Number(evidenceIdValue);
  if (!Number.isInteger(evidenceId) || evidenceId <= 0 || evidenceId > 2147483647) throw new AppError('File not found.', 404);
  const { rows } = await pool.query('SELECT file_url FROM task_evidence WHERE evidence_id = $1 AND task_id = $2', [evidenceId, taskId]);
  await streamStored(res, rows[0]?.file_url, `task-${taskId}-evidence-${evidenceId}`);
}

async function streamStored(res, name, downloadName) {
  const ext = name && path.extname(name).slice(1);
  const root = uploadRoot();
  const full = name && path.resolve(root, name);
  if (!full || !TYPES[ext] || !full.startsWith(root + path.sep)) throw new AppError('File not found.', 404);
  let info;
  try { info = await stat(full); } catch { throw new AppError('File not found.', 404); }
  res.set({
    'Content-Type': TYPES[ext],
    'Content-Length': info.size,
    'Content-Disposition': `inline; filename="${downloadName}.${ext}"`,
    'Cache-Control': 'private, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  });
  await new Promise((resolve, reject) => {
    createReadStream(full).on('error', reject).on('end', resolve).pipe(res);
  });
}
