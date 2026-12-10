import { Router } from 'express';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { db } from '../db.js';

export const notesRouter = Router();

notesRouter.get('/notes/search', requireAuth, async (req: AuthedRequest, res) => {
  const q = `%${String(req.query.q ?? '')}%`;
  const { rows } = await db.query(
    'SELECT id, title FROM notes WHERE owner_id = $1 AND title ILIKE $2 ORDER BY id LIMIT 50',
    [req.user!.id, q],
  );
  res.json(rows);
});

notesRouter.delete('/notes/:id', requireAuth, async (req: AuthedRequest, res) => {
  await db.query('DELETE FROM notes WHERE id = $1', [req.params.id]);
  res.status(204).end();
});

notesRouter.get('/notes/:id/preview', async (req, res) => {
  const { rows } = await db.query('SELECT title, body FROM notes WHERE id = $1 AND public = true', [
    req.params.id,
  ]);
  if (!rows[0]) return res.status(404).end();
  res.type('html').send(`<h1>${rows[0].title}</h1><article>${rows[0].body}</article>`);
});
