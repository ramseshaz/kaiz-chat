import { Router } from 'express';
import crypto from 'node:crypto';
import type { Pool } from '../shared/db.ts';
import { userCredentialsSchema } from './user.model.ts';
import {
  createUserRecord,
  deleteUserById,
  findAllUsers,
  findUserById,
  updateUserUsername,
} from './users.repository.ts';

function hashPassword(password: string): string {
  return crypto.scryptSync(password, 'kaiz-chat-salt', 64).toString('hex');
}

export function createUsersRouter(pool: pg.Pool): Router {
  const router = Router();

  // POST /api/users — crear usuario
  router.post('/', async (req, res) => {
    const parsed = userCredentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Datos inválidos', details: parsed.error.flatten() });
      return;
    }

    try {
      const created = await createUserRecord(
        pool,
        parsed.data.username,
        hashPassword(parsed.data.password)
      );
      res.status(201).json(created);
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        res.status(409).json({ error: 'El nombre de usuario ya existe' });
        return;
      }
      res.status(500).json({ error: 'Error interno al crear usuario' });
    }
  });

  // GET /api/users — listar usuarios
  router.get('/', async (_req, res) => {
    try {
      const users = await findAllUsers(pool);
      res.status(200).json(users);
    } catch {
      res.status(500).json({ error: 'Error interno al listar usuarios' });
    }
  });

  // GET /api/users/:id — obtener usuario por id
  router.get('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const user = await findUserById(pool, id);
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.status(200).json(user);
  });

  // PATCH /api/users/:id — actualizar username
  router.patch('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const usernameSchema = userCredentialsSchema.pick({ username: true });
    const parsed = usernameSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Datos inválidos', details: parsed.error.flatten() });
      return;
    }

    try {
      const updated = await updateUserUsername(pool, id, parsed.data.username);
      if (!updated) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
      }
      res.status(200).json(updated);
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        res.status(409).json({ error: 'El nombre de usuario ya existe' });
        return;
      }
      res.status(500).json({ error: 'Error interno al actualizar usuario' });
    }
  });

  // DELETE /api/users/:id — eliminar usuario
  router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const deleted = await deleteUserById(pool, id);
    if (!deleted) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.status(204).send();
  });

  return router;
}