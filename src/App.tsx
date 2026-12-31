import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  Cpu,
  Globe,
  HardDriveDownload,
  History,
  Info,
  KeyRound,
  Keyboard,
  MessageSquareQuote,
  Moon,
  Palette,
  Shield,
  Sliders,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  AboutWordlyView,
  BackupRestoreView,
} from './components/BackupAndAbout';
import {
  PersonalDictionaryView,
  SavedPhrasesView,
} from './components/DictionaryAndPhrases';
import {
  PrivacySettingsView,
  TextHistoryView,
} from './components/HistoryAndPrivacy';
import { LiveKeyboardPanel } from './components/LiveKeyboardPanel';
import {
  AiProvidersView,
  KeystoreSecurityView,
} from './components/ProvidersAndSecurity';
import {
  KeyboardSettingsView,
  LanguageSettingsView,
  ThemeGalleryView,
} from './components/ThemesAndLanguages';
import { WelcomeOnboarding } from './components/WelcomeOnboarding';
import { WritingAssistantView } from './components/WritingAssistantView';
import { Keyboard3DStudio } from './components/three/Keyboard3DStudio';
import {
  DEFAULT_PROVIDERS,
  loadPersistedState,
  savePersistedState,
} from './core/defaultState';
import { getTranslations } from './core/i18n';
import { containsSensitiveData } from './core/offlineEngine';
import { applyPrivacyPreset, pruneExpiredHistory } from './core/privacyPresets';
import type {
  AiProviderConfig,
  AiProviderId,
  AiRoutingState,
  BackupReminderFrequency,
  InputLanguage,
  KeyboardSettings,
  KeyboardThemeId,
  PrivacyPresetId,
  PrivacySettings,
  RetentionPeriod,
  ScreenId,
  ThemeMode,
  UiLanguage,
  WordlyAppState,
} from './core/types';

export default function App() {
  const [state, setState] = useState<WordlyAppState>(() => {
    const loaded = loadPersistedState();
    const pruned = pruneExpiredHistory(
      loaded.history,
      loaded.privacySettings.retentionPeriod
    );
    return { ...loaded, history: pruned };
  });

  const [activeScreen, setActiveScreen] = useState<ScreenId>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'dashboard';
    const loaded = loadPersistedState();
    return loaded.onboarded ? 'dashboard' : 'welcome';
  });

  const [providers, setProviders] = useState<AiProviderConfig[]>(DEFAULT_PROVIDERS);
  const [editorText, setEditorText] = useState('');
  const [assistantSeedText, setAssistantSeedText] = useState('');

  const t = getTranslations(state.uiLanguage);

  // Синхронизация светлой/тёмной темы с классом html.dark
  useEffect(() => {
    const root = document.documentElement;
    if (state.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.themeMode]);

  // Автосохранение состояния в localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Загрузка статуса серверных AI-провайдеров
  const refreshProviderStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/providers/status');
      if (!res.ok) return;
      const data = (await res.json()) as {
        providers?: Record<AiProviderId, boolean>;
      };
      if (!data.providers) return;
      setProviders((prev) =>
        prev.map((p) => ({
          ...p,
          status: data.providers?.[p.id] ? 'ready' : 'unconfigured',
          enabled: Boolean(data.providers?.[p.id]),
        }))
      );
    } catch {
      // В офлайн-режиме сервер может быть недоступен — интерфейс продолжает работать локально
    }
  }, []);

  useEffect(() => {
    void refreshProviderStatus();
  }, [refreshProviderStatus]);

  const handleTestProvider = async (id: AiProviderId) => {
    const target = providers.find((p) => p.id === id);
    try {
      const res = await fetch('/api/providers/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: id,
          model: target?.selectedModel,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: AiProviderConfig['status'];
        error?: string;
        latencyMs?: number;
      };
      setProviders((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: data.status || (data.ok ? 'ready' : 'error'),
                lastError: data.ok ? undefined : data.error,
                latencyMs: data.latencyMs,
                lastCheckedAt: new Date().toISOString(),
              }
            : p
        )
      );
    } catch (err) {
      setProviders((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: 'error',
                lastError: err instanceof Error ? err.message : 'Network error',
              }
            : p
        )
      );
    }
  };

  const updateUiLanguage = (uiLanguage: UiLanguage) =>
    setState((s) => ({ ...s, uiLanguage }));

  const updateInputLanguage = (inputLanguage: InputLanguage) =>
    setState((s) => ({ ...s, inputLanguage }));

  const updateThemeMode = (themeMode: ThemeMode) =>
    setState((s) => ({ ...s, themeMode }));

  const selectKeyboardTheme = (keyboardTheme: KeyboardThemeId) =>
    setState((s) => ({ ...s, keyboardTheme }));

  const selectPrivacyPreset = (preset: PrivacyPresetId) =>
    setState((s) => {
      const next = applyPrivacyPreset(
        s.privacySettings,
        s.keyboardSettings,
        preset
      );
      return {
        ...s,
        privacySettings: next.privacy,
        keyboardSettings: next.keyboard,
      };
    });

  const updatePrivacy = (patch: Partial<PrivacySettings>) =>
    setState((s) => ({
      ...s,
      privacySettings: { ...s.privacySettings, ...patch },
    }));

  const updateKeyboardSettings = (patch: Partial<KeyboardSettings>) =>
    setState((s) => ({
      ...s,
      keyboardSettings: { ...s.keyboardSettings, ...patch },
    }));

  const addWordToDictionary = (word: string, language: InputLanguage) => {
    setState((s) => {
      const existing = s.dictionary.find(
        (d) =>
          d.word.toLowerCase() === word.toLowerCase() && d.language === language
      );
      if (existing) {
        return {
          ...s,
          dictionary: s.dictionary.map((d) =>
            d.id === existing.id ? { ...d, frequency: d.frequency + 1 } : d
          ),
        };
      }
      return {
        ...s,
        dictionary: [
          {
            id: `dict_${Date.now()}`,
            word,
            language,
            frequency: 5,
            addedAt: new Date().toISOString(),
          },
          ...s.dictionary,
        ],
      };
    });
  };

  const deleteWord = (id: string) =>
    setState((s) => ({
      ...s,
      dictionary: s.dictionary.filter((d) => d.id !== id),
    }));

  const addPhrase = (shortcut: string, text: string, language: InputLanguage) =>
    setState((s) => ({
      ...s,
      phrases: [
        {
          id: `phr_${Date.now()}`,
          shortcut,
          text,
          language,
          usageCount: 1,
          createdAt: new Date().toISOString(),
        },
        ...s.phrases,
      ],
    }));

  const deletePhrase = (id: string) =>
    setState((s) => ({
      ...s,
      phrases: s.phrases.filter((p) => p.id !== id),
    }));

  const recordHistoryIfAllowed = (
    text: string,
    language: InputLanguage,
    source: 'keyboard' | 'writing_assistant',
    isSensitiveField = false
  ) => {
    if (!text.trim()) return;
    if (isSensitiveField) return;
    setState((s) => {
      if (!s.privacySettings.historyEnabled) return s;
      if (s.privacySettings.privateMode) return s;
      if (
        s.privacySettings.sensitiveFieldGuard &&
        containsSensitiveData(text)
      ) {
        return s;
      }
      const nextHistory = [
        {
          id: `hist_${Date.now()}`,
          text,
          language,
          source,
          createdAt: new Date().toISOString(),
        },
        ...s.history,
      ];
      return {
        ...s,
        history: pruneExpiredHistory(
          nextHistory,
          s.privacySettings.retentionPeriod
        ),
      };
    });
  };

  const copyToClipboard = (text: string) => {
    void navigator.clipboard?.writeText(text);
    setState((s) => ({
      ...s,
      clipboard: [
        {
          id: `clip_${Date.now()}`,
          text,
          pinned: false,
          copiedAt: new Date().toISOString(),
        },
        ...s.clipboard.filter((c) => c.text !== text).slice(0, 9),
      ],
    }));
  };

  // Полноэкранный режим 3D-студии
  if (activeScreen === 'studio_3d') {
    return (
      <Keyboard3DStudio
        uiLanguage={state.uiLanguage}
        inputLanguage={state.inputLanguage}
        themeMode={state.themeMode}
        keyboardTheme={state.keyboardTheme}
        editorText={editorText}
        dictionary={state.dictionary}
        phrases={state.phrases}
        keyboardSettings={state.keyboardSettings}
        onChangeEditorText={setEditorText}
        onSelectTheme={selectKeyboardTheme}
        onChangeInputLanguage={updateInputLanguage}
        onExit={() => setActiveScreen('dashboard')}
      />
    );
  }

  // Экраны приветствия и онбординга (1 и 2)
  if (activeScreen === 'welcome' || activeScreen === 'onboarding') {
    return (
      <WelcomeOnboarding
        mode={activeScreen}
        state={state}
        onUpdateUiLanguage={updateUiLanguage}
        onUpdateInputLanguage={updateInputLanguage}
        onUpdateThemeMode={updateThemeMode}
        onSelectPreset={selectPrivacyPreset}
        onToggleAiMode={(allow) => updatePrivacy({ allowAiMode: allow })}
        onGoToOnboarding={() => setActiveScreen('onboarding')}
        onComplete={() => {
          setState((s) => ({ ...s, onboarded: true }));
          setActiveScreen('dashboard');
        }}
        onOpenStudio3D={() => setActiveScreen('studio_3d')}
      />
    );
  }

  const sidebarItems: Array<{
    id: ScreenId;
    label: string;
    icon: typeof Keyboard;
  }> = [
    { id: 'dashboard', label: t.screens.dashboard, icon: Keyboard },
    { id: 'writing_assistant', label: t.screens.writing_assistant, icon: Sparkles },
    { id: 'keyboard_settings', label: t.screens.keyboard_settings, icon: Sliders },
    { id: 'theme_gallery', label: t.screens.theme_gallery, icon: Palette },
    { id: 'language_settings', label: t.screens.language_settings, icon: Globe },
    { id: 'personal_dictionary', label: t.screens.personal_dictionary, icon: BookOpen },
    { id: 'saved_phrases', label: t.screens.saved_phrases, icon: MessageSquareQuote },
    { id: 'ai_providers', label: t.screens.ai_providers, icon: Cpu },
    { id: 'api_keys', label: t.screens.api_keys, icon: KeyRound },
    { id: 'text_history', label: t.screens.text_history, icon: History },
    { id: 'privacy_settings', label: t.screens.privacy_settings, icon: Shield },
    { id: 'backup_restore', label: t.screens.backup_restore, icon: HardDriveDownload },
    { id: 'about', label: t.screens.about, icon: Info },
  ];

  const isAiReady =
    state.privacySettings.allowAiMode &&
    providers.some((p) => p.status === 'ready');

  return (
    <div
      className="min-h-screen flex flex-col liquid-backdrop text-slate-900 dark:text-slate-100"
      data-screen={activeScreen}
    >
      {/* Строгий 3-зонный Top Bar */}
      <header className="sticky top-0 z-30 glass-panel border-b border-white/60 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Зона 1: Wordmark */}
          <button
            type="button"
            onClick={() => setActiveScreen('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            WORDLY
          </button>

          {/* Зона 2: 5 лаконичных ссылок навигации */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => setActiveScreen('dashboard')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'dashboard'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : ''
              }`}
            >
              {t.navDashboard}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('writing_assistant')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'writing_assistant'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : ''
              }`}
            >
              {t.navWriting}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('theme_gallery')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'theme_gallery'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : ''
              }`}
            >
              {t.screens.theme_gallery}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('privacy_settings')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'privacy_settings'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : ''
              }`}
            >
              {t.navPrivacy}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('about')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'about'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : ''
              }`}
            >
              {t.navAbout}
            </button>
          </nav>

          {/* Зона 3: 1 основное действие */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen('studio_3d')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              <Box className="w-3.5 h-3.5" />
              <span>{t.launchStudio3D}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Панель управления языком, темой и режимами под хедером */}
      <div className="border-b border-white/50 dark:border-slate-800/70 bg-white/40 dark:bg-slate-900/35 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {t.offlineModeBadge}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isAiReady
                ? t.aiModeBadge
                : state.uiLanguage === 'ru'
                ? 'ИИ выкл. / не настроен'
                : 'AI Off / Unconfigured'}
            </span>
            {state.privacySettings.privateMode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 dark:text-amber-400 font-medium">
                  {t.privateModeActive}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="mobile-screen-select" className="sr-only">
              Select screen
            </label>
            <select
              id="mobile-screen-select"
              value={activeScreen}
              onChange={(e) => setActiveScreen(e.target.value as ScreenId)}
              className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs"
            >
              {sidebarItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
              <option value="welcome">{t.screens.welcome}</option>
              <option value="onboarding">{t.screens.onboarding}</option>
            </select>

            <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => updateUiLanguage('en')}
                className={`px-2 py-1 rounded-md font-medium ${
                  state.uiLanguage === 'en'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                UI: EN
              </button>
              <button
                type="button"
                onClick={() => updateUiLanguage('ru')}
                className={`px-2 py-1 rounded-md font-medium ${
                  state.uiLanguage === 'ru'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                UI: RU
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                updateThemeMode(state.themeMode === 'light' ? 'dark' : 'light')
              }
              aria-label="Toggle Light/Dark theme"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              {state.themeMode === 'light' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
              <span>
                {state.themeMode === 'light' ? t.themeDark : t.themeLight}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Основная сетка: боковое меню (15 экранов) + контент */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 grid lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 space-y-1 sticky top-24">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScreen(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2 px-2">
            <button
              type="button"
              onClick={() => setActiveScreen('welcome')}
              className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {t.screens.welcome}
            </button>
            <span className="text-slate-400">·</span>
            <button
              type="button"
              onClick={() => setActiveScreen('onboarding')}
              className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {t.screens.onboarding}
            </button>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">
          {activeScreen === 'dashboard' && (
            <LiveKeyboardPanel
              state={state}
              editorText={editorText}
              onChangeEditorText={setEditorText}
              onChangeInputLanguage={updateInputLanguage}
              onAddWordToDictionary={addWordToDictionary}
              onCommitHistoryEntry={(txt, lang, sensitive) =>
                recordHistoryIfAllowed(txt, lang, 'keyboard', sensitive)
              }
              onCopyToClipboard={copyToClipboard}
              onSendToWritingAssistant={(txt) => {
                setAssistantSeedText(txt);
                setActiveScreen('writing_assistant');
              }}
              onOpenStudio3D={() => setActiveScreen('studio_3d')}
            />
          )}

          {activeScreen === 'keyboard_settings' && (
            <KeyboardSettingsView
              state={state}
              onUpdateSettings={updateKeyboardSettings}
            />
          )}

          {activeScreen === 'theme_gallery' && (
            <ThemeGalleryView
              state={state}
              onSelectTheme={selectKeyboardTheme}
              onUpdateThemeMode={updateThemeMode}
              onOpenStudio3D={() => setActiveScreen('studio_3d')}
            />
          )}

          {activeScreen === 'language_settings' && (
            <LanguageSettingsView
              state={state}
              onUpdateUiLanguage={updateUiLanguage}
              onUpdateInputLanguage={updateInputLanguage}
            />
          )}

          {activeScreen === 'ai_providers' && (
            <AiProvidersView
              state={state}
              providers={providers}
              onRefreshStatus={refreshProviderStatus}
              onUpdateProviderModel={(id, model) =>
                setProviders((prev) =>
                  prev.map((p) =>
                    p.id === id ? { ...p, selectedModel: model } : p
                  )
                )
              }
              onTestProvider={handleTestProvider}
              onUpdateRouting={(patch: Partial<AiRoutingState>) =>
                setState((s) => ({
                  ...s,
                  aiRouting: { ...s.aiRouting, ...patch },
                }))
              }
            />
          )}

          {activeScreen === 'api_keys' && (
            <KeystoreSecurityView state={state} providers={providers} />
          )}

          {activeScreen === 'writing_assistant' && (
            <WritingAssistantView
              state={state}
              providers={providers}
              initialText={assistantSeedText || editorText}
              onApplyToSandbox={(txt) => {
                setEditorText(txt);
                setActiveScreen('dashboard');
              }}
              onLogHistory={(txt) =>
                recordHistoryIfAllowed(
                  txt,
                  state.inputLanguage,
                  'writing_assistant',
                  false
                )
              }
              onOpenProviders={() => setActiveScreen('ai_providers')}
            />
          )}

          {activeScreen === 'personal_dictionary' && (
            <PersonalDictionaryView
              state={state}
              onAddWord={addWordToDictionary}
              onDeleteWord={deleteWord}
            />
          )}

          {activeScreen === 'saved_phrases' && (
            <SavedPhrasesView
              state={state}
              onAddPhrase={addPhrase}
              onDeletePhrase={deletePhrase}
            />
          )}

          {activeScreen === 'text_history' && (
            <TextHistoryView
              state={state}
              onToggleHistory={(enabled) =>
                updatePrivacy({ historyEnabled: enabled })
              }
              onChangeRetention={(period: RetentionPeriod) =>
                setState((s) => ({
                  ...s,
                  privacySettings: {
                    ...s.privacySettings,
                    retentionPeriod: period,
                  },
                  history: pruneExpiredHistory(s.history, period),
                }))
              }
              onDeleteEntry={(id) =>
                setState((s) => ({
                  ...s,
                  history: s.history.filter((h) => h.id !== id),
                }))
              }
              onDeleteDay={(dateKey) =>
                setState((s) => ({
                  ...s,
                  history: s.history.filter(
                    (h) => !h.createdAt.startsWith(dateKey)
                  ),
                }))
              }
              onDeleteAll={() => setState((s) => ({ ...s, history: [] }))}
            />
          )}

          {activeScreen === 'privacy_settings' && (
            <PrivacySettingsView
              state={state}
              onSelectPreset={selectPrivacyPreset}
              onUpdatePrivacy={updatePrivacy}
            />
          )}

          {activeScreen === 'backup_restore' && (
            <BackupRestoreView
              state={state}
              onRestoreState={(next) => setState(next)}
              onUpdateReminder={(freq: BackupReminderFrequency) =>
                setState((s) => ({ ...s, backupReminder: freq }))
              }
              onMarkBackupSaved={() =>
                setState((s) => ({ ...s, lastBackupAt: new Date().toISOString() }))
              }
            />
          )}

          {activeScreen === 'about' && <AboutWordlyView state={state} />}
        </main>
      </div>
    </div>
  );
}
