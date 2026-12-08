import type pg from 'pg';
import type { User } from './user.model.ts';

const USER_COLUMNS = 'id, username, created_at AS "createdAt"';

export async function findAllUsers(pool: pg.Pool): Promise<User[]> {
  const { rows } = await pool.query<User>(
    `SELECT ${USER_COLUMNS} FROM users ORDER BY id ASC`
  );
  return rows;
}

export async function findUserById(pool: pg.Pool, id: number): Promise<User | null> {
  const { rows } = await pool.query<User>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function createUserRecord(
  pool: pg.Pool,
  username: string,
  passwordHash: string
): Promise<User> {
  const { rows } = await pool.query<User>(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING ${USER_COLUMNS}`,
    [username, passwordHash]
  );
  return rows[0];
}

export async function updateUserUsername(
  pool: pg.Pool,
  id: number,
  username: string
): Promise<User | null> {
  const { rows } = await pool.query<User>(
    `UPDATE users
     SET username = $1
     WHERE id = $2
     RETURNING ${USER_COLUMNS}`,
    [username, id]
  );
  return rows[0] ?? null;
}

export async function deleteUserById(pool: pg.Pool, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    `DELETE FROM users WHERE id = $1`,
    [id]
  );
  return (rowCount ?? 0) > 0;
}