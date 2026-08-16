import pool from '../config/db.js';

export const getCommentsByTaskId = async (taskId) => {
  const query = `
    SELECT c.id, c.comment, c.created_at, 
           u.id AS user_id, u.name AS user_name, u.role AS user_role
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.task_id = $1
    ORDER BY c.created_at ASC;
  `;
  const result = await pool.query(query, [taskId]);
  return result.rows;
};

export const createComment = async (taskId, userId, commentText) => {
  const query = `
    INSERT INTO comments (task_id, user_id, comment)
    VALUES ($1, $2, $3)
    RETURNING id, task_id, user_id, comment, created_at;
  `;
  const result = await pool.query(query, [taskId, userId, commentText]);
  const newComment = result.rows[0];

  // Fetch author details to return alongside the comment
  const userQuery = `SELECT id, name, role FROM users WHERE id = $1`;
  const userResult = await pool.query(userQuery, [userId]);
  const user = userResult.rows[0];

  return {
    ...newComment,
    user_name: user.name,
    user_role: user.role
  };
};

export const deleteComment = async (commentId, userId, userRole) => {
  // Check ownership or admin role before deleting
  const checkQuery = `SELECT * FROM comments WHERE id = $1`;
  const checkResult = await pool.query(checkQuery, [commentId]);
  const commentRow = checkResult.rows[0];

  if (!commentRow) return null;

  if (commentRow.user_id !== userId && userRole !== 'ADMIN') {
    throw new Error('Unauthorized to delete this comment');
  }

  const deleteQuery = `DELETE FROM comments WHERE id = $1 RETURNING id`;
  const result = await pool.query(deleteQuery, [commentId]);
  return result.rows[0];
};