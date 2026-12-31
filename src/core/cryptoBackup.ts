import type { WordlyAppState } from './types';

// Локальное шифрованное резервное копирование (Web Crypto AES-GCM + PBKDF2).
// Не требует облачной базы данных или платного сервера.

export interface EncryptedBackupEnvelope {
  format: 'wordly-backup-v1';
  algorithm: 'AES-GCM-256';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  createdAt: string;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createEncryptedBackup(
  state: WordlyAppState,
  passphrase: string
): Promise<EncryptedBackupEnvelope> {
  if (passphrase.trim().length < 6) {
    throw new Error('Passphrase must be at least 6 characters.');
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const iterations = 100_000;
  const key = await deriveAesKey(passphrase, salt, iterations);

  const payload = JSON.stringify({
    schema: 'wordly-state',
    version: state.version,
    exportedAt: new Date().toISOString(),
    data: state,
  });

  const encoded = new TextEncoder().encode(payload);
  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    encoded
  );

  return {
    format: 'wordly-backup-v1',
    algorithm: 'AES-GCM-256',
    kdf: 'PBKDF2-SHA256',
    iterations,
    saltBase64: toBase64(salt),
    ivBase64: toBase64(iv),
    ciphertextBase64: toBase64(new Uint8Array(encrypted)),
    createdAt: new Date().toISOString(),
  };
}

export function validateBackupEnvelope(raw: unknown): raw is EncryptedBackupEnvelope {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    obj.format === 'wordly-backup-v1' &&
    obj.algorithm === 'AES-GCM-256' &&
    obj.kdf === 'PBKDF2-SHA256' &&
    typeof obj.iterations === 'number' &&
    obj.iterations >= 10_000 &&
    typeof obj.saltBase64 === 'string' &&
    typeof obj.ivBase64 === 'string' &&
    typeof obj.ciphertextBase64 === 'string'
  );
}

export function validateRestoredState(raw: unknown): raw is WordlyAppState {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.version === 'number' &&
    (obj.uiLanguage === 'en' || obj.uiLanguage === 'ru') &&
    (obj.inputLanguage === 'en' ||
      obj.inputLanguage === 'ru' ||
      obj.inputLanguage === 'tg') &&
    Array.isArray(obj.dictionary) &&
    Array.isArray(obj.phrases) &&
    Array.isArray(obj.history) &&
    typeof obj.privacySettings === 'object' &&
    obj.privacySettings !== null &&
    typeof obj.keyboardSettings === 'object' &&
    obj.keyboardSettings !== null
  );
}

export async function decryptAndValidateBackup(
  envelope: EncryptedBackupEnvelope,
  passphrase: string
): Promise<WordlyAppState> {
  if (!validateBackupEnvelope(envelope)) {
    throw new Error('Invalid WORDLY backup file format.');
  }
  if (passphrase.trim().length < 6) {
    throw new Error('Passphrase must be at least 6 characters.');
  }

  const salt = fromBase64(envelope.saltBase64);
  const iv = fromBase64(envelope.ivBase64);
  const ciphertext = fromBase64(envelope.ciphertextBase64);
  const key = await deriveAesKey(passphrase, salt, envelope.iterations);

  let decryptedBuffer: ArrayBuffer;
  try {
    decryptedBuffer = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource
    );
  } catch {
    throw new Error('Decryption failed. Check your passphrase or backup integrity.');
  }

  const decoded = new TextDecoder().decode(decryptedBuffer);
  const parsed = JSON.parse(decoded) as { schema?: string; data?: unknown };
  if (parsed?.schema !== 'wordly-state' || !validateRestoredState(parsed.data)) {
    throw new Error('Backup payload failed schema validation.');
  }

  return parsed.data;
}
