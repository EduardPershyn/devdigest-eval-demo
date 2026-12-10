import express from 'express';
import { requireAuth, type AuthedRequest } from './auth.js';
import { db } from './db.js';
import { exportRouter } from './routes/export.js';
import { notesRouter } from './routes/notes.js';
import { readToken } from './session.js';

export const app = express();
app.use(express.json());

app.use((req: AuthedRequest, _res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (token) {
    const claims = readToken(token);
    req.user = { id: claims.sub, role: claims.role };
  }
  next();
});

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/notes', requireAuth, async (req: AuthedRequest, res) => {
  const { rows } = await db.query('SELECT id, title FROM notes WHERE owner_id = $1', [req.user!.id]);
  res.json(rows);
});

app.use(notesRouter);
app.use(exportRouter);

app.listen(Number(process.env.PORT ?? 3000));
