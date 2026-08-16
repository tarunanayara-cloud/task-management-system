import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const getUsers = async ({ search, role, sortBy = 'created_at', sortOrder = 'DESC', page = 1, limit = 10 }) => {
  let query = `SELECT id, name, email, role, created_at FROM users WHERE 1=1`;
  let countQuery = `SELECT COUNT(*) FROM users WHERE 1=1`;
  const values = [];
  let paramIndex = 1;

  if (search) {
    query += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    countQuery += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    values.push(`%${search}%`);
    paramIndex++;
  }

  if (role) {
    query += ` AND role = $${paramIndex}`;
    countQuery += ` AND role = $${paramIndex}`;
    values.push(role);
    paramIndex++;
  }

  // Whitelist sort columns for security
  const allowedSortColumns = ['name', 'email', 'role', 'created_at'];
  const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
  const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  query += ` ORDER BY ${safeSortBy} ${safeSortOrder}`;

  // Pagination
  query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  const offset = (page - 1) * limit;
  values.push(limit, offset);

  const [usersResult, countResult] = await Promise.all([
    pool.query(query, values),
    pool.query(countQuery, values.slice(0, values.length - 2))
  ]);

  return {
    users: usersResult.rows,
    total: parseInt(countResult.rows[0].count, 10)
  };
};

export const getUserById = async (id) => {
  const result = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [id]);
  return result.rows[0];
};

export const createUser = async ({ name, email, password, role }) => {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at;
    `;
    const result = await pool.query(query, [name, email, hashedPassword, role || 'MEMBER']);
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('This email address is already registered.');
    }
    throw error;
  }
};

export const updateUser = async (id, { name, email, role, password }) => {
  try {
    let query, values;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query = `UPDATE users SET name = $1, email = $2, role = $3, password = $4 WHERE id = $5 RETURNING id, name, email, role, created_at;`;
      values = [name, email, role, hashedPassword, id];
    } else {
      query = `UPDATE users SET name = $1, email = $2, role = $3 WHERE id = $4 RETURNING id, name, email, role, created_at;`;
      values = [name, email, role, id];
    }
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('This email address is already in use by another user.');
    }
    throw error;
  }
};

export const deleteUser = async (id) => {
  const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  return result.rows[0];
};