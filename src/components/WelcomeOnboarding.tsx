import React, { useState } from 'react';
import { ArrowRight, Box, Check, Lock, Sparkles, WifiOff } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import type {
  InputLanguage,
  PrivacyPresetId,
  ThemeMode,
  UiLanguage,
  WordlyAppState,
} from '../core/types';

interface WelcomeOnboardingProps {
  mode: 'welcome' | 'onboarding';
  state: WordlyAppState;
  onUpdateUiLanguage: (lang: UiLanguage) => void;
  onUpdateInputLanguage: (lang: InputLanguage) => void;
  onUpdateThemeMode: (mode: ThemeMode) => void;
  onSelectPreset: (preset: PrivacyPresetId) => void;
  onToggleAiMode: (allow: boolean) => void;
  onGoToOnboarding: () => void;
  onComplete: () => void;
  onOpenStudio3D: () => void;
}

export const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  mode,
  state,
  onUpdateUiLanguage,
  onUpdateInputLanguage,
  onUpdateThemeMode,
  onSelectPreset,
  onToggleAiMode,
  onGoToOnboarding,
  onComplete,
  onOpenStudio3D,
}) => {
  const [step, setStep] = useState(1);
  const t = getTranslations(state.uiLanguage);

  if (mode === 'welcome') {
    return (
      <div className="min-h-screen liquid-backdrop text-slate-900 dark:text-slate-100">
        <div className="min-h-screen flex flex-col justify-between px-6 py-8 md:px-12 max-w-6xl mx-auto">
        {/* Верхняя простая панель с выбором языка интерфейса и темы */}
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            WORDLY
          </span>
          <div className="flex items-center gap-2">
            <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => onUpdateUiLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  state.uiLanguage === 'en'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onUpdateUiLanguage('ru')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  state.uiLanguage === 'ru'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                RU
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateThemeMode(state.themeMode === 'light' ? 'dark' : 'light')
              }
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              {state.themeMode === 'light' ? t.themeDark : t.themeLight}
            </button>
          </div>
        </div>

        {/* Основной экран приветствия */}
        <main className="my-12 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.tagline}</span>
              <span aria-hidden="true">·</span>
              <span>Offline + Optional AI</span>
              <span aria-hidden="true">·</span>
              <span>RU / EN / TG</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.12]">
              {t.welcomeTitle}
            </h1>

            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.welcomeSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onGoToOnboarding}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <span>{t.getStarted}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onComplete}
                className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {t.skipToDashboard}
              </button>

              <button
                type="button"
                onClick={onOpenStudio3D}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors whitespace-nowrap"
              >
                <Box className="w-4 h-4" />
                <span>{t.launchStudio3D}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="glass-surface rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <WifiOff className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {state.uiLanguage === 'ru'
                      ? 'Независимый офлайн-режим'
                      : 'Independent Offline Mode'}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {state.uiLanguage === 'ru'
                      ? 'Частотные словари, биграммы, исправление опечаток и быстрые фразы работают локально без API.'
                      : 'Frequency dictionaries, next-word bigrams, spell correction, and phrase expansion work without internet.'}
                  </p>
                </div>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-slate-800" />

              <div className="flex items-start gap-3.5">
                <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {state.uiLanguage === 'ru'
                      ? '12 ИИ-инструментов по запросу'
                      : '12 Consent-Gated AI Writing Tools'}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {state.uiLanguage === 'ru'
                      ? 'Грамматика, деловой и дружелюбный стиль, перевод и очистка текста через модульных провайдеров.'
                      : 'Grammar, tone shifts, translation, smart replies, and cleaning powered by modular AI routing.'}
                  </p>
                </div>
              </div>

              <div className="h-px bg-slate-200/70 dark:bg-slate-800" />

              <div className="flex items-start gap-3.5">
                <Lock className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {state.uiLanguage === 'ru'
                      ? 'Приватность по умолчанию'
                      : 'Privacy-First Architecture'}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {state.uiLanguage === 'ru'
                      ? 'История ввода отключена по умолчанию, поля паролей и карт блокируются автоматически.'
                      : 'Text history is disabled by default, and password or banking inputs are automatically guarded.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-slate-800 pt-4">
          <span>WORDLY · Smart AI Keyboard & Writing Assistant</span>
          <span>
            {state.uiLanguage === 'ru'
              ? 'Фаза 1: Веб-студия и спецификация Android/Flutter'
              : 'Phase 1: Interactive Web Studio & Android/Flutter Architecture'}
          </span>
        </footer>
        </div>
      </div>
    );
  }

  // Экран 2: Пошаговый онбординг (3 шага)
  return (
    <div className="min-h-screen liquid-backdrop flex items-center justify-center px-6 py-10 text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-2xl glass-surface rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {state.uiLanguage === 'ru' ? `Шаг ${step} из 3` : `Step ${step} of 3`}
            </span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {step === 1 && t.onboardingStep1}
              {step === 2 && t.onboardingStep2}
              {step === 3 && t.onboardingStep3}
            </h1>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            {t.skipToDashboard}
          </button>
        </div>

        {/* Индикатор прогресса */}
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full transition-colors ${
                n <= step
                  ? 'bg-sky-600 dark:bg-sky-400'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">
                {t.uiLangLabel}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['en', 'ru'] as UiLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdateUiLanguage(lang)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      state.uiLanguage === lang
                        ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-400'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {lang === 'en' ? 'English' : 'Русский'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang === 'en'
                        ? 'Interface menus & hints'
                        : 'Меню и подсказки интерфейса'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">
                {t.inputLangLabel}
              </label>
              <div className="grid sm:grid-cols-3 gap-3">
                {(['en', 'ru', 'tg'] as InputLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdateInputLanguage(lang)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      state.inputLanguage === lang
                        ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-400'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {lang === 'en'
                        ? 'QWERTY (EN)'
                        : lang === 'ru'
                        ? 'ЙЦУКЕН (RU)'
                        : 'Тоҷикӣ (TG)'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang === 'en'
                        ? 'Offline English dictionary'
                        : lang === 'ru'
                        ? 'Локальный русский словарь'
                        : 'Луғати тоҷикӣ (ғ, ӣ, қ, ў, ҳ, ҷ)'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {(
              [
                { id: 'minimal', title: 'Minimal', desc: t.presetMinimalDesc },
                { id: 'smart', title: 'Smart', desc: t.presetSmartDesc },
                { id: 'manual', title: 'Manual', desc: t.presetManualDesc },
              ] as const
            ).map((item) => {
              const active = state.privacySettings.preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPreset(item.id)}
                  className={`w-full p-4 rounded-xl border text-left flex items-start justify-between gap-4 transition-colors ${
                    active
                      ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-400'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {item.desc}
                    </p>
                  </div>
                  {active && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.offlineModeBadge}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {state.uiLanguage === 'ru'
                  ? 'Всегда активен: подсказки слов, биграммы, исправление опечаток и личный словарь работают полностью локально.'
                  : 'Always active: word prediction, next-word context, spell correction, and personal vocabulary run locally.'}
              </p>
            </div>

            <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {state.uiLanguage === 'ru'
                    ? 'Разрешить AI-ассистент по явному клику'
                    : 'Enable user-triggered AI Writing Tools'}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {state.uiLanguage === 'ru'
                    ? 'Текст отправляется только когда вы нажимаете инструмент в ассистенте и подтверждаете отправку.'
                    : 'Text is transmitted only when you explicitly invoke a writing tool and confirm consent.'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.privacySettings.allowAiMode}
                onChange={(e) => onToggleAiMode(e.target.checked)}
                className="mt-1 h-4 w-4 accent-sky-600"
              />
            </label>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 disabled:opacity-40"
          >
            {t.prevStep}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              className="px-5 py-2 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
            >
              {t.nextStep}
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="px-5 py-2 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
            >
              {t.finishSetup}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
