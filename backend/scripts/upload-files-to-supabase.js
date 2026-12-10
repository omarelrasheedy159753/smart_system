// scripts/upload-files-to-supabase.js — one-time copy of backend/uploads/* into Supabase Storage.
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env and the buckets issues, evidence, citizen-ids.
// Safe to run again: files that are already in a bucket are skipped.
//
//   node scripts/upload-files-to-supabase.js
import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { saveFile, uploadRoot, usingSupabase } from '../src/shared/utils/storage.js';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' };
const BUCKETS = ['issues', 'evidence', 'citizen-ids'];

if (!usingSupabase()) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env first.');
  process.exit(1);
}

const root = uploadRoot();
let uploaded = 0, skipped = 0, failed = 0;

for (const bucket of BUCKETS) {
  let files = [];
  try { files = await readdir(path.join(root, bucket)); } catch { console.log(`(no local folder for ${bucket})`); continue; }

  for (const file of files) {
    const type = TYPES[path.extname(file).slice(1).toLowerCase()];
    if (!type) { skipped++; continue; }
    const name = `${bucket}/${file}`;
    try {
      await saveFile(name, await readFile(path.join(root, name)), type);
      uploaded++;
      console.log(`uploaded ${name}`);
    } catch (err) {
      if (/409|already exists|Duplicate/i.test(err.message)) { skipped++; console.log(`skipped  ${name} (already there)`); }
      else { failed++; console.error(`FAILED   ${name}: ${err.message}`); }
    }
  }
}

console.log(`\nDone. Uploaded ${uploaded}, skipped ${skipped}, failed ${failed}.`);
process.exit(failed ? 1 : 0);
