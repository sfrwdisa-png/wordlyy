// Основные типы данных приложения WORDLY.
// Разделение интерфейсного языка, языка ввода, офлайн-словаря и AI-провайдеров.

export type UiLanguage = 'en' | 'ru';
export type InputLanguage = 'en' | 'ru' | 'tg';
export type ThemeMode = 'light' | 'dark';

export type ScreenId =
  | 'welcome'
  | 'onboarding'
  | 'dashboard'
  | 'keyboard_settings'
  | 'theme_gallery'
  | 'language_settings'
  | 'ai_providers'
  | 'api_keys'
  | 'writing_assistant'
  | 'personal_dictionary'
  | 'saved_phrases'
  | 'text_history'
  | 'privacy_settings'
  | 'backup_restore'
  | 'about'
  | 'studio_3d';

export type KeyboardThemeId =
  | 'liquid_glass'
  | 'obsidian_titanium'
  | 'glacier_frost'
  | 'warm_sand'
  | 'midnight_slate';

export interface KeyboardThemeConfig {
  id: KeyboardThemeId;
  nameEn: string;
  nameRu: string;
  descriptionEn: string;
  descriptionRu: string;
  chassisHex: string;
  keycapHex: string;
  accentHex: string;
  legendHex: string;
  finishType: 'glass' | 'anodized' | 'matte';
}

export type PrivacyPresetId = 'minimal' | 'smart' | 'manual';

export type RetentionPeriod =
  | '1h'
  | '24h'
  | '2d'
  | '7d'
  | '30d'
  | '1y'
  | 'never';

export type BackupReminderFrequency = 'off' | 'daily' | 'weekly';

export interface KeyboardSettings {
  hapticFeedback: boolean;
  keySound: boolean;
  showNumberRow: boolean;
  autoCapitalize: boolean;
  offlineSuggestions: boolean;
  nextWordPrediction: boolean;
  spellCorrection: boolean;
  clipboardShortcuts: boolean;
  keyHeightScale: 'compact' | 'standard' | 'tall';
}

export interface PrivacySettings {
  preset: PrivacyPresetId;
  historyEnabled: boolean;
  retentionPeriod: RetentionPeriod;
  privateMode: boolean;
  sensitiveFieldGuard: boolean;
  aiExplicitConsentRequired: boolean;
  allowAiMode: boolean;
}

export type AiProviderId =
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'deepseek'
  | 'mistral';

export interface AiProviderConfig {
  id: AiProviderId;
  name: string;
  selectedModel: string;
  availableModels: string[];
  enabled: boolean;
  status: 'ready' | 'unconfigured' | 'error' | 'rate_limited';
  lastCheckedAt?: string;
  lastError?: string;
  latencyMs?: number;
}

export interface AiRoutingState {
  primaryProvider: AiProviderId;
  backupProviders: AiProviderId[];
  autoFallback: boolean;
}

export type WritingToolId =
  | 'fix_grammar'
  | 'fix_spelling'
  | 'improve'
  | 'professional'
  | 'friendly'
  | 'shorten'
  | 'expand'
  | 'translate'
  | 'continue'
  | 'explain'
  | 'smart_reply'
  | 'clean_text';

export interface DictionaryEntry {
  id: string;
  word: string;
  language: InputLanguage;
  frequency: number;
  addedAt: string;
}

export interface SavedPhrase {
  id: string;
  shortcut: string;
  text: string;
  language: InputLanguage;
  usageCount: number;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  text: string;
  language: InputLanguage;
  source: 'keyboard' | 'writing_assistant';
  createdAt: string;
}

export interface ClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
  copiedAt: string;
}

export interface WordlyAppState {
  version: number;
  onboarded: boolean;
  uiLanguage: UiLanguage;
  inputLanguage: InputLanguage;
  themeMode: ThemeMode;
  keyboardTheme: KeyboardThemeId;
  keyboardSettings: KeyboardSettings;
  privacySettings: PrivacySettings;
  aiRouting: AiRoutingState;
  dictionary: DictionaryEntry[];
  phrases: SavedPhrase[];
  history: HistoryEntry[];
  clipboard: ClipboardItem[];
  backupReminder: BackupReminderFrequency;
  lastBackupAt?: string;
}

export interface SuggestionItem {
  word: string;
  kind: 'completion' | 'next_word' | 'correction' | 'dictionary' | 'phrase';
  score: number;
}
