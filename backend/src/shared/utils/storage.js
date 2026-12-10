// utils/storage.js — where uploaded files live.
//
// File names look like "issues/<uuid>.jpg", "evidence/<uuid>.png" or "citizen-ids/<uuid>.pdf".
// The first part is the Supabase Storage bucket, the rest is the file's key in that bucket.
//
// - With SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set, files go to Supabase Storage (private buckets).
// - Without them, files go to the local uploads/ folder (development and tests).
import { createReadStream } from 'node:fs';
import { mkdir, writeFile, unlink, stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const DEFAULT_DIR = fileURLToPath(new URL('../../../uploads', import.meta.url));
export const uploadRoot = () => path.resolve(process.env.UPLOAD_DIR || DEFAULT_DIR);

export const usingSupabase = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

const NAME_PATTERN = /^(issues|evidence|citizen-ids)\/[A-Za-z0-9-]+\.(jpg|png|webp|pdf)$/;

function split(name) {
  if (!NAME_PATTERN.test(name || '')) return null;
  const i = name.indexOf('/');
  return { bucket: name.slice(0, i), key: name.slice(i + 1) };
}

const apiBase = () => `${process.env.SUPABASE_URL.replace(/\/+$/, '')}/storage/v1`;
// New-style keys (sb_secret_...) are not JWTs and go only in the apikey header;
// legacy service_role keys (JWTs) are sent as a Bearer token too.
const authHeaders = (extra = {}) => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key.startsWith('sb_')
    ? { apikey: key, ...extra }
    : { Authorization: `Bearer ${key}`, apikey: key, ...extra };
};

// Saves a file under `name`. Never overwrites an existing file.
export async function saveFile(name, buffer, contentType) {
  const parts = split(name);
  if (!parts) throw new Error(`Invalid file name: ${name}`);

  if (usingSupabase()) {
    const res = await fetch(`${apiBase()}/object/${parts.bucket}/${parts.key}`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': contentType, 'x-upsert': 'false' }),
      body: buffer,
    });
    if (!res.ok) throw new Error(`Supabase Storage upload failed (${res.status}): ${await res.text()}`);
    return;
  }

  const full = path.join(uploadRoot(), name);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buffer, { flag: 'wx' });
}

// Opens a stored file for reading; returns { size, stream }, or null when it does not exist.
export async function openStored(name) {
  const parts = split(name);
  if (!parts) return null;

  if (usingSupabase()) {
    const res = await fetch(`${apiBase()}/object/${parts.bucket}/${parts.key}`, { headers: authHeaders() });
    if (res.status === 400 || res.status === 404) return null;
    if (!res.ok) throw new Error(`Supabase Storage download failed (${res.status})`);
    const buffer = Buffer.from(await res.arrayBuffer());
    return { size: buffer.length, stream: Readable.from(buffer) };
  }

  const root = uploadRoot();
  const full = path.resolve(root, name);
  if (!full.startsWith(root + path.sep)) return null;
  let info;
  try { info = await stat(full); } catch { return null; }
  return { size: info.size, stream: createReadStream(full) };
}

// Deletes files; a file that is already gone is not an error.
export async function removeStored(names = []) {
  const valid = names.filter((n) => split(n));

  if (usingSupabase()) {
    const byBucket = new Map();
    for (const n of valid) {
      const { bucket, key } = split(n);
      byBucket.set(bucket, [...(byBucket.get(bucket) || []), key]);
    }
    await Promise.all([...byBucket].map(([bucket, prefixes]) => fetch(`${apiBase()}/object/${bucket}`, {
      method: 'DELETE',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefixes }),
    }).catch(() => {})));
    return;
  }

  await Promise.all(valid.map((n) => unlink(path.resolve(uploadRoot(), n)).catch(() => {})));
}
