// Архитектурный план WORDLY для Android (Flutter/Dart + Kotlin InputMethodService).
// Честное описание состояния Фазы 1 и структуры модулей.

export interface PhaseRoadmapItem {
  phase: number;
  titleEn: string;
  titleRu: string;
  status: 'implemented_in_web_studio' | 'architecture_ready' | 'planned';
  summaryEn: string;
  summaryRu: string;
}

export const WORDLY_ROADMAP: PhaseRoadmapItem[] = [
  {
    phase: 1,
    titleEn: 'Architecture, Design System, Localization & 15 Screens',
    titleRu: 'Архитектура, дизайн-система, локализация и 15 экранов',
    status: 'implemented_in_web_studio',
    summaryEn:
      'Implemented in this Web Studio because Flutter/Android SDKs are absent in the container. Includes 3D Hardware Studio, RU/EN UI separation, and Liquid Glass light/dark themes.',
    summaryRu:
      'Реализовано в веб-студии (так как Flutter/Android SDK отсутствуют в контейнере). Включает 3D-студию клавиатуры, раздельную локализацию RU/EN и темы Liquid Glass.',
  },
  {
    phase: 2,
    titleEn: 'Local Storage, Settings, Languages & Feature Control',
    titleRu: 'Локальное хранилище, настройки, языки и пресеты',
    status: 'implemented_in_web_studio',
    summaryEn:
      'Persisted settings, Minimal/Smart/Manual privacy presets, and CIS language extension hooks implemented with localStorage.',
    summaryRu:
      'Сохранение настроек, пресеты Minimal/Smart/Manual и задел для языков СНГ реализованы локально.',
  },
  {
    phase: 3,
    titleEn: 'Native Android Keyboard (Kotlin InputMethodService)',
    titleRu: 'Нативная Android-клавиатура (Kotlin InputMethodService)',
    status: 'architecture_ready',
    summaryEn:
      'NOT executable in a browser sandbox. Kotlin InputMethodService blueprint & MethodChannel bridge spec are documented below for Android Studio builds.',
    summaryRu:
      'НЕ исполняется в браузере. Спецификация Kotlin InputMethodService и MethodChannel подготовлены ниже для сборки в Android Studio.',
  },
  {
    phase: 4,
    titleEn: 'Offline Word Suggestions & Personal Dictionary',
    titleRu: 'Офлайн-подсказки слов и личный словарь',
    status: 'implemented_in_web_studio',
    summaryEn:
      'Frequency lexicon, bigram next-word prediction, Levenshtein spell correction, personal dictionary, and saved phrases are active locally.',
    summaryRu:
      'Частотный словарь, биграммы, исправление опечаток по Левенштейну, личный словарь и фразы работают автономно.',
  },
  {
    phase: 5,
    titleEn: 'Modular Multi-AI Provider System & Keystore Spec',
    titleRu: 'Модульная Multi-AI архитектура и спецификация Keystore',
    status: 'implemented_in_web_studio',
    summaryEn:
      'Server-side Google Gemini integration + modular provider routing, fallback, and Android Keystore architecture.',
    summaryRu:
      'Серверная интеграция Google Gemini, маршрутизация провайдеров, fallback и архитектура Android Keystore.',
  },
  {
    phase: 6,
    titleEn: '12 AI Writing Assistant Tools',
    titleRu: '12 ИИ-инструментов ассистента письма',
    status: 'implemented_in_web_studio',
    summaryEn:
      'All 12 writing tools wired with explicit user consent and sensitive-data filtering.',
    summaryRu:
      'Все 12 инструментов работают с явным согласием пользователя и защитой от утечки чувствительных полей.',
  },
  {
    phase: 7,
    titleEn: 'Text History, Privacy Controls & Encrypted Backup',
    titleRu: 'История текста, приватность и шифрованный бэкап',
    status: 'implemented_in_web_studio',
    summaryEn:
      'Disabled-by-default history, retention periods, Private Mode, and AES-GCM encrypted .wordly backup/restore.',
    summaryRu:
      'История отключена по умолчанию, сроки хранения, Приватный режим и локальный AES-GCM бэкап .wordly.',
  },
  {
    phase: 8,
    titleEn: 'Android APK Packaging, SQLite & Device Benchmarking',
    titleRu: 'Сборка Android APK, SQLite и профилирование на устройстве',
    status: 'planned',
    summaryEn:
      'Requires local Android SDK / Flutter toolchain to compile native APK and benchmark InputMethodService latency.',
    summaryRu:
      'Требует локальный Flutter + Android SDK для компиляции APK и замеров задержки InputMethodService.',
  },
];

export const FLUTTER_TREE_SPEC = `lib/
├── app/                # Root router, theme wiring, dependency container
├── core/               # Result types, validators, sensitive-field detector
├── keyboard/           # Layout definitions (QWERTY, ЙЦУКЕН, CIS hooks)
├── ai/                 # Writing tool prompts & explicit consent gate
├── providers/          # Gemini, Groq, OpenRouter, DeepSeek, Mistral adapters
├── services/           # MethodChannel bridge to Kotlin InputMethodService
├── models/             # Immutable state models
├── suggestions/        # Offline frequency, bigram & Levenshtein engine
├── languages/          # UI localization (RU/EN) vs Input layouts
├── history/            # Opt-in encrypted SQLite history & retention pruning
├── privacy/            # Minimal / Smart / Manual presets
├── storage/            # SQLite DAO + Android Keystore wrapper
├── backup/             # AES-GCM .wordly file export & schema validation
├── themes/             # Liquid Glass light & dark tokens
├── settings/           # Persisted keyboard preferences
├── widgets/            # Reusable glass panels, keycap buttons
└── screens/            # All 15 WORDLY screens

android/
└── app/
    └── native_keyboard/
        ├── WordlyInputMethodService.kt
        ├── KeystoreSecretVault.kt
        └── KeyboardBridgeChannel.kt`;

export const KOTLIN_IME_BLUEPRINT = `// android/app/native_keyboard/WordlyInputMethodService.kt
// Шаблон системной клавиатуры Android (Phase 3 — требует Android Studio / SDK)
class WordlyInputMethodService : InputMethodService() {

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        // Определяем защищённые поля (пароли, PIN, банковские формы)
        val inputType = info?.inputType ?: 0
        val variation = inputType and InputType.TYPE_MASK_VARIATION
        val isSensitive = variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
                          variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD ||
                          variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD

        // При isSensitive == true полностью отключаем запись истории и подсказки из облака
        keyboardBridge.setSensitiveFieldGuard(isSensitive)
    }
}`;
