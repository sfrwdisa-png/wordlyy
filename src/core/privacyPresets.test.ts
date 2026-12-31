import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPrivacyPreset, pruneExpiredHistory } from './privacyPresets';
import { createInitialAppState } from './defaultState';

test('changing privacy preset never silently enables history or cloud AI', () => {
  const initial = createInitialAppState();
  const basePrivacy = {
    ...initial.privacySettings,
    historyEnabled: false,
    allowAiMode: false,
  };

  const smart = applyPrivacyPreset(basePrivacy, initial.keyboardSettings, 'smart');
  assert.equal(smart.privacy.historyEnabled, false);
  assert.equal(smart.privacy.allowAiMode, false);

  const manual = applyPrivacyPreset(basePrivacy, initial.keyboardSettings, 'manual');
  assert.equal(manual.privacy.historyEnabled, false);
  assert.equal(manual.privacy.allowAiMode, false);

  const minimal = applyPrivacyPreset(
    { ...basePrivacy, historyEnabled: true, allowAiMode: true },
    initial.keyboardSettings,
    'minimal'
  );
  assert.equal(minimal.privacy.historyEnabled, false);
  assert.equal(minimal.privacy.allowAiMode, false);
});

test('pruneExpiredHistory removes entries older than retention period', () => {
  const now = Date.parse('2026-12-30T12:00:00Z');
  const entries = [
    {
      id: 'recent',
      text: 'Recent note',
      language: 'en' as const,
      source: 'keyboard' as const,
      createdAt: '2026-12-30T11:30:00Z',
    },
    {
      id: 'expired',
      text: 'Old note',
      language: 'en' as const,
      source: 'keyboard' as const,
      createdAt: '2026-12-30T09:00:00Z',
    },
  ];

  const pruned1h = pruneExpiredHistory(entries, '1h', now);
  assert.equal(pruned1h.length, 1);
  assert.equal(pruned1h[0].id, 'recent');

  const keepAll = pruneExpiredHistory(entries, 'never', now);
  assert.equal(keepAll.length, 2);
});
