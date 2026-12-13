import crypto from 'node:crypto';

const ALGO = 'aes-256-gcm';

function deriveKey(secretOverride?: string): Buffer {
  const raw =
    secretOverride ||
    process.env.AI_BYOK_ENCRYPTION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'aurelia-lyceum-local-dev-byok-secret-v1';
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

export function encryptByokKey(plainApiKey: string, secretOverride?: string): string {
  const trimmed = plainApiKey.trim();
  if (trimmed.length < 8) {
    throw new Error('API key is too short to encrypt.');
  }
  const key = deriveKey(secretOverride);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(trimmed, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [
    'v1',
    iv.toString('base64url'),
    authTag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join('.');
}

export function decryptByokKey(payload: string, secretOverride?: string): string {
  const parts = payload.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Invalid encrypted BYOK payload format.');
  }
  const key = deriveKey(secretOverride);
  const iv = Buffer.from(parts[1], 'base64url');
  const authTag = Buffer.from(parts[2], 'base64url');
  const ciphertext = Buffer.from(parts[3], 'base64url');

  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plain.toString('utf8');
}

export function maskApiKey(plainApiKey: string): string {
  const t = plainApiKey.trim();
  if (t.length <= 8) return '••••••••';
  return t.slice(0, 4) + '••••••' + t.slice(-4);
}
