import type {
  HistoryEntry,
  KeyboardSettings,
  PrivacyPresetId,
  PrivacySettings,
  RetentionPeriod,
} from './types';

// Управление пресетами приватности и политикой хранения истории.
// ВАЖНОЕ ПРАВИЛО: смена пресета НИКОГДА не включает скрыто запись истории или облачный ИИ.

export function applyPrivacyPreset(
  currentPrivacy: PrivacySettings,
  currentKeyboard: KeyboardSettings,
  preset: PrivacyPresetId
): { privacy: PrivacySettings; keyboard: KeyboardSettings } {
  if (preset === 'minimal') {
    return {
      privacy: {
        ...currentPrivacy,
        preset: 'minimal',
        // Строго офлайн: история остаётся отключённой, AI режим выключен
        historyEnabled: false,
        allowAiMode: false,
        sensitiveFieldGuard: true,
        aiExplicitConsentRequired: true,
      },
      keyboard: {
        ...currentKeyboard,
        offlineSuggestions: true,
        nextWordPrediction: false,
        spellCorrection: true,
      },
    };
  }

  if (preset === 'smart') {
    return {
      privacy: {
        ...currentPrivacy,
        preset: 'smart',
        // Никогда не включаем историю автоматически при смене пресета!
        historyEnabled: currentPrivacy.historyEnabled,
        // Никогда не включаем облачный ИИ скрытно — сохраняем текущее явное решение пользователя
        allowAiMode: currentPrivacy.allowAiMode,
        sensitiveFieldGuard: true,
        aiExplicitConsentRequired: true,
      },
      keyboard: {
        ...currentKeyboard,
        offlineSuggestions: true,
        nextWordPrediction: true,
        spellCorrection: true,
      },
    };
  }

  // manual: пользователь сам управляет каждым флагом
  return {
    privacy: {
      ...currentPrivacy,
      preset: 'manual',
    },
    keyboard: { ...currentKeyboard },
  };
}

export function getRetentionDurationMs(period: RetentionPeriod): number | null {
  switch (period) {
    case '1h':
      return 60 * 60 * 1000;
    case '24h':
      return 24 * 60 * 60 * 1000;
    case '2d':
      return 2 * 24 * 60 * 60 * 1000;
    case '7d':
      return 7 * 24 * 60 * 60 * 1000;
    case '30d':
      return 30 * 24 * 60 * 60 * 1000;
    case '1y':
      return 365 * 24 * 60 * 60 * 1000;
    case 'never':
      return null;
  }
}

export function pruneExpiredHistory(
  entries: HistoryEntry[],
  period: RetentionPeriod,
  nowMs: number = Date.now()
): HistoryEntry[] {
  const maxAgeMs = getRetentionDurationMs(period);
  if (maxAgeMs === null) return entries;
  return entries.filter((entry) => {
    const ts = Date.parse(entry.createdAt);
    if (Number.isNaN(ts)) return false;
    return nowMs - ts <= maxAgeMs;
  });
}
