import pool from '../config/db.js';

export const getTasks = async ({ status, priority, assignee, search, sortBy = 'created_at', sortOrder = 'DESC', page = 1, limit = 10 }) => {
  let query = `
    SELECT tasks.*, users.name as assignee_name, 
           TO_CHAR(tasks.due_date, 'YYYY-MM-DD') as due_date
    FROM tasks 
    LEFT JOIN users ON tasks.assigned_to = users.id 
    WHERE 1=1
  `;
  let countQuery = `SELECT COUNT(*) FROM tasks LEFT JOIN users ON tasks.assigned_to = users.id WHERE 1=1`;
  const values = [];
  let paramIndex = 1;

  // 1. Status Filter
  if (status) {
    query += ` AND tasks.status = $${paramIndex}`;
    countQuery += ` AND tasks.status = $${paramIndex}`;
    values.push(status);
    paramIndex++;
  }
  
  // 2. Priority Filter
  if (priority) {
    query += ` AND tasks.priority = $${paramIndex}`;
    countQuery += ` AND tasks.priority = $${paramIndex}`;
    values.push(priority);
    paramIndex++;
  }

  // 3. Assignee Filter
  if (assignee) {
    if (assignee === 'unassigned') {
      query += ` AND tasks.assigned_to IS NULL`;
      countQuery += ` AND tasks.assigned_to IS NULL`;
    } else {
      query += ` AND tasks.assigned_to = $${paramIndex}`;
      countQuery += ` AND tasks.assigned_to = $${paramIndex}`;
      values.push(assignee);
      paramIndex++;
    }
  }

  // 4. Search Filter (Title or Description)
  if (search) {
    query += ` AND (tasks.title ILIKE $${paramIndex} OR tasks.description ILIKE $${paramIndex})`;
    countQuery += ` AND (tasks.title ILIKE $${paramIndex} OR tasks.description ILIKE $${paramIndex})`;
    values.push(`%${search}%`);
    paramIndex++;
  }

  // 5. Sorting
  const allowedSortColumns = ['title', 'status', 'priority', 'due_date', 'created_at', 'updated_at'];
  const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
  const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  
  query += ` ORDER BY tasks.${safeSortBy} ${safeSortOrder}`;

  // 6. Pagination
  query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  const offset = (page - 1) * limit;
  values.push(limit, offset);

  const [tasksResult, countResult] = await Promise.all([
    pool.query(query, values),
    pool.query(countQuery, values.slice(0, values.length - 2))
  ]);

  return {
    tasks: tasksResult.rows,
    total: parseInt(countResult.rows[0].count, 10)
  };
};

export const getTaskById = async (id) => {
  const query = `
    SELECT tasks.*, users.name as assignee_name, 
           TO_CHAR(tasks.due_date, 'YYYY-MM-DD') as due_date
    FROM tasks 
    LEFT JOIN users ON tasks.assigned_to = users.id 
    WHERE tasks.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const createTask = async (taskData) => {
  const { title, description, status, priority, assigned_to, due_date } = taskData;
  const query = `
    INSERT INTO tasks (title, description, status, priority, assigned_to, due_date)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *, TO_CHAR(due_date, 'YYYY-MM-DD') as due_date;
  `;
  const result = await pool.query(query, [title, description, status, priority, assigned_to, due_date]);
  return result.rows[0];
};

export const updateTask = async (id, taskData) => {
  const keys = Object.keys(taskData);
  if (keys.length === 0) return null;

  const setString = keys.map((key, index) => `${key} = $${index + 2}`).join(', ');
  const values = [id, ...Object.values(taskData)];

  const query = `
    UPDATE tasks 
    SET ${setString}, updated_at = CURRENT_TIMESTAMP
    WHERE id = $1 
    RETURNING *, TO_CHAR(due_date, 'YYYY-MM-DD') as due_date;
  `;
  
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const deleteTask = async (id) => {
  const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
  return result.rows[0];
};