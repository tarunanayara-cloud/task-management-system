import pool from '../config/db.js';

export const findUserByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

export const createUser = async (name, email, hashedPassword, role = 'MEMBER') => {
  const query = `
    INSERT INTO users (name, email, password, role) 
    VALUES ($1, $2, $3, $4) 
    RETURNING id, name, email, role, created_at;
  `;
  const result = await pool.query(query, [name, email, hashedPassword, role]);
  return result.rows[0];
};
