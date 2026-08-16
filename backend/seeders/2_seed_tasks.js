export const seed = async (pool) => {
  // Fetch users to assign tasks
  const usersRes = await pool.query('SELECT id FROM users LIMIT 2');
  if (usersRes.rows.length === 0) return console.log('  -> No users found to assign tasks.');

  const user1 = usersRes.rows[0].id;
  const user2 = usersRes.rows.length > 1 ? usersRes.rows[1].id : user1;

  const tasksToSeed = [
    { title: 'Design Database Schema', desc: 'Create tables', status: 'COMPLETED', priority: 'HIGH', user: user1 },
    { title: 'Build Authentication API', desc: 'Implement JWT', status: 'IN_PROGRESS', priority: 'URGENT', user: user1 },
    { title: 'Create Dashboard UI', desc: 'Use React & Tailwind', status: 'PENDING', priority: 'MEDIUM', user: user2 }
  ];

  for (const task of tasksToSeed) {
    // Check if task exists by title
    const checkRes = await pool.query('SELECT id FROM tasks WHERE title = $1', [task.title]);

    if (checkRes.rows.length > 0) {
      // UPDATE if it exists
      await pool.query(
        `UPDATE tasks SET description = $1, status = $2, priority = $3, assigned_to = $4 WHERE id = $5`,
        [task.desc, task.status, task.priority, task.user, checkRes.rows[0].id]
      );
    } else {
      // INSERT if it does not exist
      await pool.query(
        `INSERT INTO tasks (title, description, status, priority, assigned_to, due_date)
         VALUES ($1, $2, $3, $4, $5, CURRENT_DATE + INTERVAL '2 days')`,
        [task.title, task.desc, task.status, task.priority, task.user]
      );
    }
  }
  
  console.log(`  -> Processed ${tasksToSeed.length} tasks (Inserted/Updated).`);
};