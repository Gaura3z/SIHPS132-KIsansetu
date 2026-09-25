import crypto from 'node:crypto';
import { DEMO_USERS } from '../data/seedData.js';
import { loadLocalCollection, updateLocalCollection } from './localStore.js';

interface CredentialRecord {
  userId: string;
  salt: string;
  hash: string;
}

if (process.env.VERCEL === '1' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be configured in Vercel environment variables.');
}
const sessionSecret = process.env.SESSION_SECRET || 'kisansetu-local-session-secret-change-me';
const credentials: CredentialRecord[] = loadLocalCollection(
  'authCredentials',
  Object.values(DEMO_USERS).map((user) => createCredential(user.id, '1234'))
);
Object.values(DEMO_USERS).forEach((user) => {
  if (!credentials.some((credential) => credential.userId === user.id)) credentials.push(createCredential(user.id, '1234'));
});

function createCredential(userId: string, pin: string): CredentialRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  return { userId, salt, hash: crypto.scryptSync(pin, salt, 64).toString('hex') };
}

export function validatePin(pin?: string): void {
  if (!pin || !/^\d{4,6}$/.test(pin)) {
    throw new Error('Security PIN must contain 4 to 6 digits.');
  }
}

export function setUserPin(userId: string, pin: string): void {
  validatePin(pin);
  const next = createCredential(userId, pin);
  const index = credentials.findIndex((record) => record.userId === userId);
  if (index >= 0) credentials[index] = next;
  else credentials.push(next);
  updateLocalCollection('authCredentials', credentials);
}

export function verifyUserPin(userId: string, pin: string): boolean {
  validatePin(pin);
  const record = credentials.find((item) => item.userId === userId);
  if (!record) return false;
  const supplied = crypto.scryptSync(pin, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

export function issueSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + 1000 * 60 * 60 * 12 })).toString('base64url');
  const signature = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token?: string): string | null {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub?: string; exp?: number };
    return data.sub && data.exp && data.exp > Date.now() ? data.sub : null;
  } catch {
    return null;
  }
}
