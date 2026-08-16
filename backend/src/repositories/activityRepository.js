import pool from '../config/db.js';

export const createActivity = async ({ taskId, userId, action, details }) => {
  const query = `
    INSERT INTO task_activities (task_id, user_id, action, details)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const values = [taskId, userId || null, action, details];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

export const findByTaskId = async (taskId) => {
  const query = `
    SELECT ta.*, u.name as user_name, u.role as user_role
    FROM task_activities ta
    LEFT JOIN users u ON ta.user_id = u.id
    WHERE ta.task_id = $1
    ORDER BY ta.created_at DESC;
  `;
  const { rows } = await pool.query(query, [taskId]);
  return rows;
};

// Also support object format for imports like: import { activityRepository }
export const activityRepository = {
  create: createActivity,
  createActivity: createActivity,
  findByTaskId: findByTaskId
};