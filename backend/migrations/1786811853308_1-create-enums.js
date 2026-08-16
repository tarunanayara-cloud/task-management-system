export const shorthands = undefined;

export async function up(pgm) {
  pgm.sql(`
    CREATE TYPE user_role AS ENUM ('ADMIN', 'MEMBER');
    CREATE TYPE task_status AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED');
    CREATE TYPE task_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
  `);
}

export async function down(pgm) {
  pgm.sql(`
    DROP TYPE task_priority;
    DROP TYPE task_status;
    DROP TYPE user_role;
  `);
}