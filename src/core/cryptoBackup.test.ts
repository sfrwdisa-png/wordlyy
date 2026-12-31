import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEncryptedBackup,
  decryptAndValidateBackup,
  validateBackupEnvelope,
} from './cryptoBackup';
import { createInitialAppState } from './defaultState';

test('encrypted backup roundtrip preserves state and rejects wrong passphrase', async () => {
  const state = createInitialAppState();
  state.dictionary.push({
    id: 'custom-1',
    word: 'neomorphism',
    language: 'en',
    frequency: 3,
    addedAt: '2026-12-30T10:00:00Z',
  });

  const envelope = await createEncryptedBackup(state, 'secret-pass-2026');
  assert.equal(validateBackupEnvelope(envelope), true);

  const restored = await decryptAndValidateBackup(envelope, 'secret-pass-2026');
  assert.equal(restored.dictionary.some((d) => d.word === 'neomorphism'), true);
  assert.equal(restored.privacySettings.historyEnabled, false);

  await assert.rejects(
    () => decryptAndValidateBackup(envelope, 'wrong-passphrase'),
    /Decryption failed/
  );
});

test('validateBackupEnvelope rejects malformed backup payloads', () => {
  assert.equal(validateBackupEnvelope({ format: 'unknown' }), false);
  assert.equal(validateBackupEnvelope(null), false);
});
