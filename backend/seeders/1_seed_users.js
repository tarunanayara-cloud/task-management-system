import bcrypt from 'bcryptjs';

export const seed = async (pool) => {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const query = `
    INSERT INTO users (name, email, password, role) 
    VALUES 
      ('Alice Admin', 'alice@example.com', $1, 'ADMIN'),
      ('Bob Builder', 'bob@example.com', $1, 'MEMBER')
    ON CONFLICT (email) 
    DO UPDATE SET 
      name = EXCLUDED.name,
      password = EXCLUDED.password,
      role = EXCLUDED.role;
  `;
  
  const result = await pool.query(query, [hashedPassword]);
  console.log(`  -> Processed ${result.rowCount} users with hashed passwords (Inserted/Updated).`);
};