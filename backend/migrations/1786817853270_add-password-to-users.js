export const shorthands = undefined;

export async function up(pgm) {
  // We add it without NOT NULL first so we don't break existing seeded users
  pgm.sql(`ALTER TABLE users ADD COLUMN password VARCHAR(255);`);
}

export async function down(pgm) {
  pgm.sql(`ALTER TABLE users DROP COLUMN password;`);
}