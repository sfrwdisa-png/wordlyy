import type { AiProviderConfig, WordlyAppState } from './types';

export const STORAGE_KEY = 'wordly_studio_state_v1';

export const DEFAULT_PROVIDERS: AiProviderConfig[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    selectedModel: 'gemini-helium',
    availableModels: ['gemini-helium', 'gemini-3.5-flash-lite'],
    enabled: true,
    status: 'ready',
  },
  {
    id: 'groq',
    name: 'Groq Cloud',
    selectedModel: 'llama-3.3-70b-versatile',
    availableModels: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
    enabled: false,
    status: 'unconfigured',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    selectedModel: 'openai/gpt-4o-mini',
    availableModels: ['openai/gpt-4o-mini', 'anthropic/claude-3.5-haiku'],
    enabled: false,
    status: 'unconfigured',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    selectedModel: 'deepseek-chat',
    availableModels: ['deepseek-chat', 'deepseek-reasoner'],
    enabled: false,
    status: 'unconfigured',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    selectedModel: 'mistral-small-latest',
    availableModels: ['mistral-small-latest', 'mistral-large-latest'],
    enabled: false,
    status: 'unconfigured',
  },
];

export function createInitialAppState(): WordlyAppState {
  const now = new Date().toISOString();
  return {
    version: 1,
    onboarded: false,
    uiLanguage: 'en',
    inputLanguage: 'en',
    themeMode: 'light',
    keyboardTheme: 'liquid_glass',
    keyboardSettings: {
      hapticFeedback: true,
      keySound: false,
      showNumberRow: true,
      autoCapitalize: true,
      offlineSuggestions: true,
      nextWordPrediction: true,
      spellCorrection: true,
      clipboardShortcuts: true,
      keyHeightScale: 'standard',
    },
    privacySettings: {
      preset: 'smart',
      // История ВСЕГДА отключена по умолчанию
      historyEnabled: false,
      retentionPeriod: '7d',
      privateMode: false,
      sensitiveFieldGuard: true,
      aiExplicitConsentRequired: true,
      allowAiMode: true,
    },
    aiRouting: {
      primaryProvider: 'gemini',
      backupProviders: ['groq', 'openrouter'],
      autoFallback: true,
    },
    dictionary: [
      { id: 'd1', word: 'WORDLY', language: 'en', frequency: 12, addedAt: now },
      { id: 'd2', word: 'sprint', language: 'en', frequency: 8, addedAt: now },
      { id: 'd3', word: 'архитектура', language: 'ru', frequency: 10, addedAt: now },
      { id: 'd4', word: 'согласование', language: 'ru', frequency: 7, addedAt: now },
      { id: 'd5', word: 'Тоҷикистон', language: 'tg', frequency: 9, addedAt: now },
    ],
    phrases: [
      {
        id: 'p1',
        shortcut: 'omw',
        text: 'On my way, will be there in 10 minutes.',
        language: 'en',
        usageCount: 14,
        createdAt: now,
      },
      {
        id: 'p2',
        shortcut: 'thx',
        text: 'Thank you for the quick update!',
        language: 'en',
        usageCount: 19,
        createdAt: now,
      },
      {
        id: 'p3',
        shortcut: 'спс',
        text: 'Спасибо за оперативный ответ, всё получил.',
        language: 'ru',
        usageCount: 15,
        createdAt: now,
      },
      {
        id: 'p4',
        shortcut: 'созвон',
        text: 'Давайте созвонимся сегодня во второй половине дня.',
        language: 'ru',
        usageCount: 9,
        createdAt: now,
      },
      {
        id: 'p5',
        shortcut: 'слм',
        text: 'Ассалому алайкум! Корҳо чӣ хел?',
        language: 'tg',
        usageCount: 11,
        createdAt: now,
      },
    ],
    history: [],
    clipboard: [
      {
        id: 'c1',
        text: 'WORDLY Phase 1 architecture review',
        pinned: true,
        copiedAt: now,
      },
      {
        id: 'c2',
        text: 'Добрый день! Направляю обновлённый текст.',
        pinned: false,
        copiedAt: now,
      },
    ],
    backupReminder: 'weekly',
  };
}

export function loadPersistedState(): WordlyAppState {
  const fallback = createInitialAppState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WordlyAppState>;
    return {
      ...fallback,
      ...parsed,
      keyboardSettings: {
        ...fallback.keyboardSettings,
        ...(parsed.keyboardSettings ?? {}),
      },
      privacySettings: {
        ...fallback.privacySettings,
        ...(parsed.privacySettings ?? {}),
      },
      aiRouting: {
        ...fallback.aiRouting,
        ...(parsed.aiRouting ?? {}),
      },
      dictionary: Array.isArray(parsed.dictionary)
        ? parsed.dictionary
        : fallback.dictionary,
      phrases: Array.isArray(parsed.phrases) ? parsed.phrases : fallback.phrases,
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
      clipboard: Array.isArray(parsed.clipboard)
        ? parsed.clipboard
        : fallback.clipboard,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: WordlyAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Игнорируем переполнение localStorage в ограниченном режиме
  }
}
