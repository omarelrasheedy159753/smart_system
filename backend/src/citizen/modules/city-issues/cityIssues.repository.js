// modules/city-issues/cityIssues.repository.js — SQL for citizen issue reports
import pool from '../../../shared/config/db.js';
import { storeFiles, removeFiles, imagesJson } from '../../../shared/modules/issue-images/issueImages.js';

// Saves the report and its files together: if anything fails, neither is kept
export async function createIssue({
  citizenId, title, category, type, description, location, latitude, longitude,
}, files = []) {
  const client = await pool.connect();
  let written = [];
  try {
    await client.query('BEGIN');
    const { rows: [issue] } = await client.query(`
      INSERT INTO issues
        (citizen_id, title, issue_category, issue_type, description, location, latitude, longitude, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'open')
      RETURNING issue_id
    `, [citizenId, title, category, type, description, location, latitude, longitude]);
    written = await storeFiles(client, issue.issue_id, files);
    const { rows: [saved] } = await client.query(`
      SELECT i.issue_id, i.citizen_id, i.title, i.issue_category, i.issue_type, i.description,
             i.location, i.latitude, i.longitude, i.status, i.created_at, ${imagesJson('i')} AS images
      FROM issues i WHERE i.issue_id = $1
    `, [issue.issue_id]);
    await client.query('COMMIT');
    return saved;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    await removeFiles(written);
    throw err;
  } finally { client.release(); }
}

export async function issueBelongsTo(citizenId, issueId) {
  const { rows } = await pool.query('SELECT 1 FROM issues WHERE issue_id = $1 AND citizen_id = $2', [issueId, citizenId]);
  return rows.length > 0;
}
