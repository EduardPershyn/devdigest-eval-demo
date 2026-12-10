import { exec, execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { Router } from 'express';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { db } from '../db.js';

export const exportRouter = Router();

// Zip the caller's notes into /tmp/exports/<name>.zip and stream it back.
exportRouter.post('/export', requireAuth, (req: AuthedRequest, res) => {
  const name = String(req.body.name ?? 'notes');
  exec(`zip -r /tmp/exports/${name}.zip /data/notes/${req.user!.id}`, (err) => {
    if (err) return res.status(500).json({ error: 'export failed' });
    res.download(`/tmp/exports/${name}.zip`);
  });
});

// Build version shown in the export manifest.
exportRouter.get('/export/version', (_req, res) => {
  execFile('git', ['rev-parse', '--short', 'HEAD'], (err, stdout) => {
    res.json({ version: err ? 'unknown' : stdout.trim() });
  });
});

// Notes listing with an ETag so browsers can revalidate.
exportRouter.get('/export/notes', requireAuth, async (req: AuthedRequest, res) => {
  const { rows } = await db.query('SELECT id, title, body FROM notes WHERE owner_id = $1', [req.user!.id]);
  const body = JSON.stringify(rows);
  const etag = createHash('md5').update(body).digest('hex');
  res.set('ETag', `W/"${etag}"`).type('application/json').send(body);
});
