/* eslint-camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
  pgm.db.query(`
    ALTER TABLE tasks 
    ALTER COLUMN due_date TYPE DATE USING due_date::DATE;
  `);
};

exports.down = pgm => {
  pgm.db.query(`
    ALTER TABLE tasks 
    ALTER COLUMN due_date TYPE TIMESTAMP USING due_date::TIMESTAMP;
  `);
};