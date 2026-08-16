import pool from '../config/db.js';

export const getTaskStats = async (userId) => {
  const query = `
    SELECT 
      COUNT(*) AS total_tasks,
      COUNT(*) FILTER (WHERE status = 'PENDING') AS pending_tasks,
      COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS in_progress_tasks,
      COUNT(*) FILTER (WHERE status = 'COMPLETED') AS completed_tasks,
      COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status != 'COMPLETED') AS overdue_tasks,
      COUNT(*) FILTER (WHERE assigned_to = $1) AS my_tasks
    FROM tasks;
  `;
  const result = await pool.query(query, [userId]);
  return result.rows[0];
};