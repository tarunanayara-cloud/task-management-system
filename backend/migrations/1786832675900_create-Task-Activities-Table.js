/* eslint-camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
  pgm.db.query(`
    CREATE TABLE IF NOT EXISTS task_activities (
      id SERIAL PRIMARY KEY,
      task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      action VARCHAR(100) NOT NULL,
      details TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

exports.down = pgm => {
  pgm.db.query(`DROP TABLE IF EXISTS task_activities;`);
};