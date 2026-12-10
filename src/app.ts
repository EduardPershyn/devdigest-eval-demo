import express from 'express';
import { requireAuth, type AuthedRequest } from './auth.js';
import { db } from './db.js';

export const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/notes', requireAuth, async (req: AuthedRequest, res) => {
  const { rows } = await db.query('SELECT id, title FROM notes WHERE owner_id = $1', [req.user!.id]);
  res.json(rows);
});

app.listen(Number(process.env.PORT ?? 3000));
