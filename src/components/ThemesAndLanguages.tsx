import React from 'react';
import { Box, Check } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import {
  INPUT_LANGUAGE_CATALOG,
  KEYBOARD_THEMES,
} from '../core/keyboardLayouts';
import type {
  InputLanguage,
  KeyboardSettings,
  KeyboardThemeId,
  ThemeMode,
  UiLanguage,
  WordlyAppState,
} from '../core/types';

interface KeyboardSettingsViewProps {
  state: WordlyAppState;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
}

export const KeyboardSettingsView: React.FC<KeyboardSettingsViewProps> = ({
  state,
  onUpdateSettings,
}) => {
  const s = state.keyboardSettings;
  const isRu = state.uiLanguage === 'ru';

  const toggles: Array<{
    key: keyof KeyboardSettings;
    label: string;
    desc: string;
  }> = [
    {
      key: 'offlineSuggestions',
      label: isRu ? 'Офлайн-подсказки слов' : 'Offline Word Suggestions',
      desc: isRu
        ? 'Локальный частотный словарь и личная лексика без интернета.'
        : 'Local frequency dictionary and personal vocabulary without API calls.',
    },
    {
      key: 'nextWordPrediction',
      label: isRu ? 'Предсказание следующего слова' : 'Next-Word Prediction',
      desc: isRu
        ? 'Контекстные биграммы на основе предыдущего слова.'
        : 'Context bigrams derived from your previous word.',
    },
    {
      key: 'spellCorrection',
      label: isRu ? 'Автокоррекция опечаток' : 'Local Spell Correction',
      desc: isRu
        ? 'Поиск ближайших слов по расстоянию Левенштейна.'
        : 'Levenshtein edit-distance matching for typos.',
    },
    {
      key: 'showNumberRow',
      label: isRu ? 'Отдельный ряд цифр' : 'Dedicated Number Row',
      desc: isRu
        ? 'Постоянный ряд цифр над основной раскладкой.'
        : 'Show digits 1–0 above the alpha layout.',
    },
    {
      key: 'autoCapitalize',
      label: isRu ? 'Автозаглавная буква' : 'Auto-Capitalization',
      desc: isRu
        ? 'Включать Shift после точки и переноса строки.'
        : 'Automatically capitalize after sentence punctuation.',
    },
    {
      key: 'clipboardShortcuts',
      label: isRu ? 'Быстрый буфер обмена' : 'Clipboard Shortcuts',
      desc: isRu
        ? 'Панель недавних скопированных фрагментов (где разрешено системой).'
        : 'Quick paste tray where permitted by Android.',
    },
    {
      key: 'hapticFeedback',
      label: isRu ? 'Тактильный отклик' : 'Haptic Key Feedback',
      desc: isRu
        ? 'Вибрация при нажатии клавиш (для нативного IME на Android).'
        : 'Vibration feedback configuration for Android InputMethodService.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {isRu ? 'Настройки клавиатуры' : 'Keyboard Settings'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Поведение клавиш, высота раскладки и автономный движок ввода.'
            : 'Key ergonomics, height scale, and offline prediction toggles.'}
        </p>
      </div>

      <div className="glass-surface rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        {toggles.map((item) => (
          <label
            key={item.key}
            className="flex items-start justify-between gap-4 p-4 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.label}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {item.desc}
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(s[item.key])}
              onChange={(e) => onUpdateSettings({ [item.key]: e.target.checked })}
              className="mt-1 h-4 w-4 accent-sky-600"
            />
          </label>
        ))}

        <div className="p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRu ? 'Высота клавиш' : 'Key Height Scale'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isRu
                ? 'Комфортный размер клавиш в интерактивной панели.'
                : 'Adjust vertical comfort of key rows.'}
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['compact', 'standard', 'tall'] as const).map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() => onUpdateSettings({ keyHeightScale: scale })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize ${
                  s.keyHeightScale === scale
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {scale}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ThemeGalleryViewProps {
  state: WordlyAppState;
  onSelectTheme: (id: KeyboardThemeId) => void;
  onUpdateThemeMode: (mode: ThemeMode) => void;
  onOpenStudio3D: () => void;
}

export const ThemeGalleryView: React.FC<ThemeGalleryViewProps> = ({
  state,
  onSelectTheme,
  onUpdateThemeMode,
  onOpenStudio3D,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.screens.theme_gallery}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isRu
              ? 'Темы синхронизируются с 2D-клавиатурой и 3D-моделью WORDLY Studio.'
              : 'Themes sync directly across both the interactive keyboard and 3D Hardware Studio.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onUpdateThemeMode('light')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                state.themeMode === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.themeLight}
            </button>
            <button
              type="button"
              onClick={() => onUpdateThemeMode('dark')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                state.themeMode === 'dark'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.themeDark}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenStudio3D}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold"
          >
            <Box className="w-3.5 h-3.5" />
            <span>{t.launchStudio3D}</span>
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(Object.keys(KEYBOARD_THEMES) as KeyboardThemeId[]).map((id) => {
          const theme = KEYBOARD_THEMES[id];
          const active = state.keyboardTheme === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTheme(id)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-sky-600 ring-2 ring-sky-500/20 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div
                className="h-24 rounded-xl p-3 flex flex-col justify-between border border-black/5 mb-3"
                style={{ backgroundColor: theme.chassisHex }}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-6 flex-1 rounded-md border border-black/10"
                    style={{ backgroundColor: theme.keycapHex }}
                  />
                  <span
                    className="h-6 flex-1 rounded-md border border-black/10"
                    style={{ backgroundColor: theme.keycapHex }}
                  />
                  <span
                    className="h-6 w-12 rounded-md"
                    style={{ backgroundColor: theme.accentHex }}
                  />
                </div>
                <div
                  className="h-5 w-2/3 mx-auto rounded-md border border-black/10"
                  style={{ backgroundColor: theme.keycapHex }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {isRu ? theme.nameRu : theme.nameEn}
                </div>
                {active && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isRu ? theme.descriptionRu : theme.descriptionEn}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface LanguageSettingsViewProps {
  state: WordlyAppState;
  onUpdateUiLanguage: (lang: UiLanguage) => void;
  onUpdateInputLanguage: (lang: InputLanguage) => void;
}

export const LanguageSettingsView: React.FC<LanguageSettingsViewProps> = ({
  state,
  onUpdateUiLanguage,
  onUpdateInputLanguage,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.language_settings}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Язык интерфейса приложения настраивается независимо от языка раскладки клавиатуры.'
            : 'Application interface language is strictly separated from keyboard input layouts.'}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.uiLangLabel}
          </h2>
          <div className="flex gap-2">
            {(['en', 'ru'] as UiLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onUpdateUiLanguage(lang)}
                className={`flex-1 py-2.5 px-3 rounded-xl border text-sm font-medium ${
                  state.uiLanguage === lang
                    ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {lang === 'en' ? 'English' : 'Русский'}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.inputLangLabel}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {(['en', 'ru', 'tg'] as InputLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onUpdateInputLanguage(lang)}
                className={`py-2.5 px-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                  state.inputLanguage === lang
                    ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {lang === 'en'
                  ? 'QWERTY (EN)'
                  : lang === 'ru'
                  ? 'ЙЦУКЕН (RU)'
                  : 'Тоҷикӣ (TG)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Архитектура языков СНГ (честный статус без ложных обещаний) */}
      <div className="glass-surface rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200/70 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {isRu
              ? 'Матрица раскладок и задел для языков СНГ'
              : 'Input Layout Matrix & CIS Expansion Architecture'}
          </h2>
        </div>
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {INPUT_LANGUAGE_CATALOG.map((item) => (
            <div
              key={item.code}
              className="p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {isRu ? item.nameRu : item.nameEn}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.script} · {isRu ? item.noteRu : item.noteEn}
                </div>
              </div>
              <span
                className={`text-xs font-medium ${
                  item.status === 'implemented'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.status === 'implemented'
                  ? isRu
                    ? 'Активно'
                    : 'Implemented'
                  : isRu
                  ? 'Архитектура готова'
                  : 'Architecture ready'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
