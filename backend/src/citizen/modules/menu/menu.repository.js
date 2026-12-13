import pool from '../../../shared/config/db.js';

// PostgreSQL returns NUMERIC as text. Expose the price as a JSON number.
function toItem(row) {
  return row ? { ...row, price: Number(row.price) } : null;
}

export async function findAll() {
  const result = await pool.query('SELECT id, name, description, price FROM menu_items ORDER BY id');
  return result.rows.map(toItem);
}

export async function findById(id) {
  const result = await pool.query(
    'SELECT id, name, description, price FROM menu_items WHERE id = $1', [id]
  );
  return toItem(result.rows[0]);
}

export async function create({ name, description, price }) {
  const result = await pool.query(
    `INSERT INTO menu_items (name, description, price) VALUES ($1, $2, $3)
     RETURNING id, name, description, price`,
    [name, description, price]
  );
  return toItem(result.rows[0]);
}

export async function update(id, { name, description, price }) {
  const result = await pool.query(
    `UPDATE menu_items SET name = $1, description = $2, price = $3 WHERE id = $4
     RETURNING id, name, description, price`,
    [name, description, price, id]
  );
  return toItem(result.rows[0]);
}

export async function remove(id) {
  const result = await pool.query('DELETE FROM menu_items WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}
