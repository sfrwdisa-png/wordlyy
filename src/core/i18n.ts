import type { UiLanguage, WritingToolId } from './types';

// Локализация интерфейса приложения WORDLY (строго отделена от языка ввода клавиатуры).
export interface TranslationStrings {
  appName: string;
  tagline: string;
  navDashboard: string;
  navWriting: string;
  navStudio3D: string;
  navPrivacy: string;
  navAbout: string;
  launchStudio3D: string;
  openWorkspace: string;
  offlineModeBadge: string;
  aiModeBadge: string;
  privateModeActive: string;
  themeLight: string;
  themeDark: string;
  uiLangLabel: string;
  inputLangLabel: string;

  // Screens directory
  screens: {
    welcome: string;
    onboarding: string;
    dashboard: string;
    keyboard_settings: string;
    theme_gallery: string;
    language_settings: string;
    ai_providers: string;
    api_keys: string;
    writing_assistant: string;
    personal_dictionary: string;
    saved_phrases: string;
    text_history: string;
    privacy_settings: string;
    backup_restore: string;
    about: string;
    studio_3d: string;
  };

  welcomeTitle: string;
  welcomeSubtitle: string;
  getStarted: string;
  skipToDashboard: string;
  onboardingStep1: string;
  onboardingStep2: string;
  onboardingStep3: string;
  nextStep: string;
  prevStep: string;
  finishSetup: string;

  // Dashboard & Keyboard
  liveSandboxTitle: string;
  liveSandboxSubtitle: string;
  sensitiveFieldToggle: string;
  sensitiveFieldWarning: string;
  clearEditor: string;
  copyEditor: string;
  openInAssistant: string;
  addToDictionary: string;
  noSuggestions: string;
  detectedLang: string;
  symbolsPanel: string;
  emojiPanel: string;
  clipboardPanel: string;
  phrasesPanel: string;

  // Writing tools
  writingTitle: string;
  writingSubtitle: string;
  inputPlaceholder: string;
  outputLabel: string;
  runTool: string;
  applyToEditor: string;
  copyResult: string;
  aiConsentNotice: string;
  grantConsentAndRun: string;
  aiUnavailableTitle: string;
  aiUnavailableBody: string;
  sensitiveBlockedError: string;
  translateTargetLabel: string;

  tools: Record<WritingToolId, { title: string; desc: string }>;

  // Privacy & History
  historyDisabledTitle: string;
  historyDisabledDesc: string;
  enableHistoryBtn: string;
  disableHistoryBtn: string;
  retentionLabel: string;
  deleteAllHistory: string;
  searchHistoryPlaceholder: string;
  presetMinimalDesc: string;
  presetSmartDesc: string;
  presetManualDesc: string;

  // Backup
  backupTitle: string;
  backupSubtitle: string;
  passphraseLabel: string;
  exportBackup: string;
  importBackup: string;
  confirmRestoreTitle: string;
  confirmRestoreBody: string;
  confirmRestoreAction: string;
  cancelAction: string;
}

const en: TranslationStrings = {
  appName: 'WORDLY',
  tagline: 'Smart Keyboard & Writing Assistant',
  navDashboard: 'Workspace',
  navWriting: 'Writing AI',
  navStudio3D: '3D Keyboard',
  navPrivacy: 'Privacy',
  navAbout: 'Architecture',
  launchStudio3D: '3D Studio',
  openWorkspace: 'Open Workspace',
  offlineModeBadge: 'Offline Engine',
  aiModeBadge: 'AI Mode Ready',
  privateModeActive: 'Private Mode On',
  themeLight: 'Light',
  themeDark: 'Dark',
  uiLangLabel: 'Interface Language',
  inputLangLabel: 'Keyboard Layout',

  screens: {
    welcome: 'Welcome',
    onboarding: 'Onboarding',
    dashboard: 'Keyboard Workspace',
    keyboard_settings: 'Keyboard Settings',
    theme_gallery: 'Theme Gallery',
    language_settings: 'Languages & CIS',
    ai_providers: 'AI Providers',
    api_keys: 'Keystore & Secrets',
    writing_assistant: 'Writing Assistant',
    personal_dictionary: 'Personal Dictionary',
    saved_phrases: 'Saved Phrases',
    text_history: 'Text History',
    privacy_settings: 'Privacy Controls',
    backup_restore: 'Backup & Restore',
    about: 'About & Phase 1',
    studio_3d: '3D Hardware Studio',
  },

  welcomeTitle: 'Type faster offline. Refine effortlessly with AI.',
  welcomeSubtitle:
    'WORDLY separates local predictive typing from optional cloud writing tools. Essential keyboard intelligence stays fast, private, and free of API dependencies.',
  getStarted: 'Start Guided Setup',
  skipToDashboard: 'Open Keyboard Workspace',
  onboardingStep1: 'Choose Interface & Input Languages',
  onboardingStep2: 'Select Privacy Preset',
  onboardingStep3: 'Offline Engine vs. Optional AI Mode',
  nextStep: 'Continue',
  prevStep: 'Back',
  finishSetup: 'Launch WORDLY',

  liveSandboxTitle: 'Interactive Keyboard & Prediction Sandbox',
  liveSandboxSubtitle:
    'Test QWERTY / ЙЦУКЕН / Тоҷикӣ layouts, live 3D desk computer screen, offline predictions, phrases, and emoji.',
  sensitiveFieldToggle: 'Simulate Password / Banking Field',
  sensitiveFieldWarning:
    'Protected field active: history capture and AI transmission are automatically blocked.',
  clearEditor: 'Clear',
  copyEditor: 'Copy',
  openInAssistant: 'Send to Writing Tools',
  addToDictionary: 'Save word',
  noSuggestions: 'Type a word to see offline predictions',
  detectedLang: 'Detected',
  symbolsPanel: '123 / Sym',
  emojiPanel: 'Emoji',
  clipboardPanel: 'Clipboard',
  phrasesPanel: 'Phrases',

  writingTitle: 'AI Writing Assistant (12 Tools)',
  writingSubtitle:
    'Transform drafts only when you trigger an explicit action. Text is never sent automatically.',
  inputPlaceholder: 'Enter or paste text to refine, translate, or clean...',
  outputLabel: 'Result',
  runTool: 'Apply Tool',
  applyToEditor: 'Insert into Sandbox',
  copyResult: 'Copy Output',
  aiConsentNotice:
    'Confirm sending this text to the active AI provider for processing.',
  grantConsentAndRun: 'Confirm & Process',
  aiUnavailableTitle: 'AI Mode requires a configured provider connection',
  aiUnavailableBody:
    'Essential offline typing, spell correction, personal dictionary, and phrase expansion remain active without AI. Enable AI Mode in Privacy or check AI Providers to use cloud writing tools.',
  sensitiveBlockedError:
    'Blocked: Text appears to contain sensitive credentials, card numbers, or banking details.',
  translateTargetLabel: 'Target language',

  tools: {
    fix_grammar: { title: 'Fix Grammar', desc: 'Correct syntax and agreement errors' },
    fix_spelling: { title: 'Fix Spelling', desc: 'Fix typos while keeping original tone' },
    improve: { title: 'Improve Text', desc: 'Enhance clarity, flow, and readability' },
    professional: { title: 'Professional Style', desc: 'Formal business and executive tone' },
    friendly: { title: 'Friendly Style', desc: 'Warm, approachable conversational tone' },
    shorten: { title: 'Shorten Text', desc: 'Condense key points without losing meaning' },
    expand: { title: 'Expand Text', desc: 'Elaborate with clear supporting context' },
    translate: { title: 'Translate', desc: 'Natural translation between EN, RU, and CIS' },
    continue: { title: 'Continue Writing', desc: 'Draft the next coherent sentences' },
    explain: { title: 'Explain Text', desc: 'Break down complex text in plain terms' },
    smart_reply: { title: 'Smart Reply', desc: 'Generate concise contextual reply options' },
    clean_text: { title: 'Text Cleaner', desc: 'Strip clutter, formatting artifacts, and noise' },
  },

  historyDisabledTitle: 'Text history is disabled by default',
  historyDisabledDesc:
    'WORDLY never secretly records keystrokes. You can explicitly enable local encrypted history below and choose an automatic retention window.',
  enableHistoryBtn: 'Enable Local History',
  disableHistoryBtn: 'Disable History',
  retentionLabel: 'Auto-delete retention',
  deleteAllHistory: 'Delete All History',
  searchHistoryPlaceholder: 'Search saved entries...',
  presetMinimalDesc:
    'Strict local-only typing with offline dictionary. History off, AI Mode off, zero external network calls.',
  presetSmartDesc:
    'Full offline prediction + spell correction + user-triggered AI Writing Tools when a provider is ready. History remains off unless you enable it.',
  presetManualDesc:
    'Granular per-feature control over suggestions, autocorrect, AI consent, and retention rules.',

  backupTitle: 'Encrypted Local Backup & Restore',
  backupSubtitle:
    'Export your dictionary, phrases, settings, and optional history into an AES-GCM encrypted .wordly file stored wherever you choose.',
  passphraseLabel: 'Encryption passphrase (min 6 characters)',
  exportBackup: 'Create Encrypted Backup',
  importBackup: 'Select Backup File to Restore',
  confirmRestoreTitle: 'Confirm Overwrite Existing Data',
  confirmRestoreBody:
    'Restoring from this validated backup will replace your current dictionary, saved phrases, and settings.',
  confirmRestoreAction: 'Restore & Overwrite',
  cancelAction: 'Cancel',
};

const ru: TranslationStrings = {
  appName: 'WORDLY',
  tagline: 'Умная клавиатура и ассистент письма',
  navDashboard: 'Клавиатура',
  navWriting: 'ИИ-редактор',
  navStudio3D: '3D-студия',
  navPrivacy: 'Приватность',
  navAbout: 'Архитектура',
  launchStudio3D: '3D-студия',
  openWorkspace: 'Открыть студию',
  offlineModeBadge: 'Офлайн-движок',
  aiModeBadge: 'ИИ подключён',
  privateModeActive: 'Приватный режим',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  uiLangLabel: 'Язык интерфейса',
  inputLangLabel: 'Раскладка ввода',

  screens: {
    welcome: 'Приветствие',
    onboarding: 'Настройка',
    dashboard: 'Рабочая панель',
    keyboard_settings: 'Настройки клавиатуры',
    theme_gallery: 'Галерея тем',
    language_settings: 'Языки и СНГ',
    ai_providers: 'ИИ-провайдеры',
    api_keys: 'Хранилище ключей',
    writing_assistant: 'Ассистент письма',
    personal_dictionary: 'Личный словарь',
    saved_phrases: 'Быстрые фразы',
    text_history: 'История текста',
    privacy_settings: 'Приватность',
    backup_restore: 'Резервная копия',
    about: 'О проекте и Фаза 1',
    studio_3d: '3D-студия клавиатуры',
  },

  welcomeTitle: 'Быстрый ввод офлайн. Умная редактура по вашему запросу.',
  welcomeSubtitle:
    'WORDLY разделяет локальные алгоритмы подсказок и облачные ИИ-инструменты. Базовая клавиатура работает быстро, конфиденциально и без зависимости от API.',
  getStarted: 'Начать настройку',
  skipToDashboard: 'Перейти к клавиатуре',
  onboardingStep1: 'Язык интерфейса и раскладка ввода',
  onboardingStep2: 'Выберите пресет приватности',
  onboardingStep3: 'Офлайн-движок и опциональный ИИ',
  nextStep: 'Далее',
  prevStep: 'Назад',
  finishSetup: 'Запустить WORDLY',

  liveSandboxTitle: 'Интерактивная клавиатура и офлайн-подсказки',
  liveSandboxSubtitle:
    'Проверьте раскладки QWERTY / ЙЦУКЕН / Тоҷикӣ, живой экран 3D-компьютера, офлайн-подсказки, фразы и эмодзи.',
  sensitiveFieldToggle: 'Имитировать поле пароля / карты',
  sensitiveFieldWarning:
    'Защищённое поле: запись истории и отправка в ИИ полностью заблокированы.',
  clearEditor: 'Очистить',
  copyEditor: 'Копировать',
  openInAssistant: 'В ассистент',
  addToDictionary: 'В словарь',
  noSuggestions: 'Начните ввод для офлайн-подсказок',
  detectedLang: 'Язык',
  symbolsPanel: '123 / Симв',
  emojiPanel: 'Эмодзи',
  clipboardPanel: 'Буфер',
  phrasesPanel: 'Фразы',

  writingTitle: 'ИИ-ассистент письма (12 инструментов)',
  writingSubtitle:
    'Текст отправляется провайдеру только после вашего явного действия и подтверждения.',
  inputPlaceholder: 'Введите или вставьте текст для обработки...',
  outputLabel: 'Результат',
  runTool: 'Выполнить',
  applyToEditor: 'Вставить в редактор',
  copyResult: 'Копировать',
  aiConsentNotice:
    'Подтвердите отправку этого фрагмента выбранному ИИ-провайдеру.',
  grantConsentAndRun: 'Подтвердить и обработать',
  aiUnavailableTitle: 'Для ИИ-инструментов требуется активный провайдер',
  aiUnavailableBody:
    'Офлайн-подсказки, исправление опечаток, личный словарь и быстрые фразы работают без ИИ. Включите ИИ-режим в Приватности или проверьте раздел ИИ-провайдеров.',
  sensitiveBlockedError:
    'Заблокировано: текст содержит признаки пароля, банковской карты или секретных данных.',
  translateTargetLabel: 'Язык перевода',

  tools: {
    fix_grammar: { title: 'Исправить грамматику', desc: 'Устранение синтаксических и падежных ошибок' },
    fix_spelling: { title: 'Исправить орфографию', desc: 'Исправление опечаток с сохранением стиля' },
    improve: { title: 'Улучшить текст', desc: 'Повышение ясности, связности и читаемости' },
    professional: { title: 'Деловой стиль', desc: 'Строгий профессиональный тон переписки' },
    friendly: { title: 'Дружелюбный стиль', desc: 'Тёплая и естественная подача' },
    shorten: { title: 'Сократить текст', desc: 'Сжатие без потери ключевого смысла' },
    expand: { title: 'Расширить текст', desc: 'Раскрытие мыслей с полезными деталями' },
    translate: { title: 'Перевести', desc: 'Естественный перевод (RU, EN, языки СНГ)' },
    continue: { title: 'Продолжить текст', desc: 'Логичное продолжение начатого абзаца' },
    explain: { title: 'Объяснить текст', desc: 'Краткий разбор сложного фрагмента простыми словами' },
    smart_reply: { title: 'Умный ответ', desc: 'Варианты лаконичных контекстных ответов' },
    clean_text: { title: 'Очистка текста', desc: 'Удаление мусора, лишних пробелов и артефактов' },
  },

  historyDisabledTitle: 'История текста отключена по умолчанию',
  historyDisabledDesc:
    'WORDLY никогда не записывает нажатия клавиш скрытно. Вы можете явно включить локальную историю и задать срок хранения.',
  enableHistoryBtn: 'Включить историю',
  disableHistoryBtn: 'Отключить историю',
  retentionLabel: 'Срок автоудаления',
  deleteAllHistory: 'Удалить всю историю',
  searchHistoryPlaceholder: 'Поиск по сохранённым записям...',
  presetMinimalDesc:
    'Только локальный ввод и офлайн-словарь. История выключена, ИИ отключён, сетевые запросы не выполняются.',
  presetSmartDesc:
    'Полный офлайн-движок + ИИ-инструменты по вашему нажатию. История остаётся выключенной, пока вы не включите её сами.',
  presetManualDesc:
    'Детальный контроль каждого модуля: подсказки, автокоррекция, согласие на ИИ и политика хранения.',

  backupTitle: 'Локальная зашифрованная резервная копия',
  backupSubtitle:
    'Сохраните словарь, фразы, настройки и историю в зашифрованный файл .wordly (AES-GCM) без облачных серверов.',
  passphraseLabel: 'Пароль шифрования (минимум 6 символов)',
  exportBackup: 'Создать зашифрованную копию',
  importBackup: 'Выбрать файл для восстановления',
  confirmRestoreTitle: 'Подтвердите перезапись данных',
  confirmRestoreBody:
    'Восстановление из проверенного файла заменит текущий словарь, фразы и настройки.',
  confirmRestoreAction: 'Восстановить и заменить',
  cancelAction: 'Отмена',
};

export function getTranslations(lang: UiLanguage): TranslationStrings {
  return lang === 'ru' ? ru : en;
}
