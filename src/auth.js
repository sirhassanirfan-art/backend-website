// Passwords and login tokens use only what is built into Node.js.
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const TOKEN_DAYS = 7;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt, 64);
  return `scrypt:${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password, stored = '') {
  const [, salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const key = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return key.length === expected.length && timingSafeEqual(key, expected);
}

function sign(text) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is missing. Add it to .env or to Vercel environment variables.');
  return createHmac('sha256', process.env.AUTH_SECRET).update(text).digest('base64url');
}

export function createToken(patientId) {
  const payload = Buffer.from(JSON.stringify({ id: String(patientId), exp: Date.now() + TOKEN_DAYS * 864e5 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

/** Returns the patient id inside a valid token, or null. */
export function readToken(token = '') {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const good = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null;
  try {
    const { id, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return exp > Date.now() ? id : null;
  } catch {
    return null;
  }
}

/** Put this before any route that needs a signed-in patient. */
export function requireAuth(req, res, next) {
  const id = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!id) return res.status(401).json({ message: 'Please sign in to continue.' });
  req.patientId = id;
  next();
}
