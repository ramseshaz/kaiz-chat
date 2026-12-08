import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

describe('CRUD REST /api/users', () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM users WHERE username LIKE 'test_crud_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE username LIKE 'test_crud_%'");
    await pool.end();
  });

  it('crea, lee, actualiza y elimina un usuario', async () => {
    const createRes = await request(app)
      .post('/api/users')
      .send({ username: 'test_crud_kaiz', password: 'password123' });

    expect(createRes.status).toBe(201);
    expect(createRes.body.username).toBe('test_crud_kaiz');
    expect(createRes.body.password_hash).toBeUndefined();

    const userId = createRes.body.id;

    const getRes = await request(app).get(`/api/users/${userId}`);
    expect(getRes.status).toBe(200);

    const patchRes = await request(app)
      .patch(`/api/users/${userId}`)
      .send({ username: 'test_crud_kaiz_2' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.username).toBe('test_crud_kaiz_2');

    const delRes = await request(app).delete(`/api/users/${userId}`);
    expect(delRes.status).toBe(204);
  });

  it('rechaza entradas inválidas con 400', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ username: 'ab', password: '123' });
    expect(res.status).toBe(400);
  });
});