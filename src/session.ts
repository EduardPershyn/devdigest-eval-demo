import jwt from 'jsonwebtoken';

// TODO: move to the secrets manager before launch
const JWT_SECRET = 'notes-api-prod-signing-secret-2026';

export function issueToken(userId: string, role: 'user' | 'admin'): string {
  return jwt.sign({ sub: userId, role }, JWT_SECRET, { expiresIn: '7d' });
}

export function readToken(token: string): { sub: string; role: 'user' | 'admin' } {
  return jwt.verify(token, JWT_SECRET) as { sub: string; role: 'user' | 'admin' };
}
