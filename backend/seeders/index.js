import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../src/config/db.js';

// Get current directory in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const runAllSeeders = async () => {
  try {
    // Find all .js files except this index.js file, sorted alphabetically/numerically
    const files = fs.readdirSync(__dirname)
      .filter(file => file.endsWith('.js') && file !== 'index.js')
      .sort();
    // Run each seeder sequentially
    for (const file of files) {     
      // Dynamically import the seeder module
      const module = await import(`./${file}`);
      // Execute the exported seed function, passing the db pool
      if (typeof module.seed === 'function') {
        await module.seed(pool);
      }
    }
    
    console.log('\n✅ All seeders executed successfully!');
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
  } finally {
    // Close the connection once everything is done
    await pool.end();
  }
};

runAllSeeders();