import React, { useState } from 'react';
import { AlertCircle, Check, Copy, Lock, Send, Sparkles } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import { containsSensitiveData } from '../core/offlineEngine';
import type {
  AiProviderConfig,
  WordlyAppState,
  WritingToolId,
} from '../core/types';

interface WritingAssistantViewProps {
  state: WordlyAppState;
  providers: AiProviderConfig[];
  initialText: string;
  onApplyToSandbox: (text: string) => void;
  onLogHistory: (text: string) => void;
  onOpenProviders: () => void;
}

const TOOL_ORDER: WritingToolId[] = [
  'fix_grammar',
  'fix_spelling',
  'improve',
  'professional',
  'friendly',
  'shorten',
  'expand',
  'translate',
  'continue',
  'explain',
  'smart_reply',
  'clean_text',
];

export const WritingAssistantView: React.FC<WritingAssistantViewProps> = ({
  state,
  providers,
  initialText,
  onApplyToSandbox,
  onLogHistory,
  onOpenProviders,
}) => {
  const t = getTranslations(state.uiLanguage);
  const [sourceText, setSourceText] = useState(
    initialText ||
      (state.uiLanguage === 'ru'
        ? 'Привет команда, мы планируем релиз новои функции в пятницу но нужно еше проверить тесты.'
        : 'Hi team, we are planning to ship the new feature on friday but still needs to check tests.')
  );
  const [selectedTool, setSelectedTool] = useState<WritingToolId>('fix_grammar');
  const [targetLanguage, setTargetLanguage] = useState('Russian');
  const [resultText, setResultText] = useState('');
  const [usedProvider, setUsedProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [awaitingConsent, setAwaitingConsent] = useState(false);
  const [copied, setCopied] = useState(false);

  const primaryProvider = providers.find(
    (p) => p.id === state.aiRouting.primaryProvider
  );
  const hasReadyProvider = providers.some((p) => p.status === 'ready');
  const aiAvailable = state.privacySettings.allowAiMode && hasReadyProvider;

  const executeTool = async (explicitConsent: boolean) => {
    setErrorMsg(null);
    if (!sourceText.trim()) {
      setErrorMsg(
        state.uiLanguage === 'ru'
          ? 'Введите текст перед запуском инструмента.'
          : 'Please enter text before running a tool.'
      );
      return;
    }
    if (
      state.privacySettings.sensitiveFieldGuard &&
      containsSensitiveData(sourceText)
    ) {
      setErrorMsg(t.sensitiveBlockedError);
      return;
    }

    setLoading(true);
    setAwaitingConsent(false);
    try {
      const response = await fetch('/api/ai/writing-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: selectedTool,
          text: sourceText,
          targetLanguage: selectedTool === 'translate' ? targetLanguage : undefined,
          primaryProvider: state.aiRouting.primaryProvider,
          backupProviders: state.aiRouting.backupProviders,
          autoFallback: state.aiRouting.autoFallback,
          model: primaryProvider?.selectedModel,
          explicitConsent,
        }),
      });

      const data = (await response.json()) as {
        result?: string;
        usedProvider?: string;
        error?: string;
      };
      if (!response.ok || !data.result) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
      setResultText(data.result);
      setUsedProvider(data.usedProvider || state.aiRouting.primaryProvider);
      onLogHistory(data.result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRunClick = () => {
    setErrorMsg(null);
    if (
      state.privacySettings.sensitiveFieldGuard &&
      containsSensitiveData(sourceText)
    ) {
      setErrorMsg(t.sensitiveBlockedError);
      return;
    }
    if (state.privacySettings.aiExplicitConsentRequired) {
      setAwaitingConsent(true);
      return;
    }
    void executeTool(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.writingTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.writingSubtitle}
          </p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span>
            {state.uiLanguage === 'ru' ? 'Провайдер:' : 'Primary:'}{' '}
            <strong className="text-slate-900 dark:text-white">
              {primaryProvider?.name ?? state.aiRouting.primaryProvider}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>{primaryProvider?.selectedModel}</span>
        </div>
      </div>

      {!aiAvailable && (
        <div className="glass-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-amber-200 dark:border-amber-900/60">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.aiUnavailableTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.aiUnavailableBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProviders}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
          >
            {t.screens.ai_providers}
          </button>
        </div>
      )}

      {/* Сетка 12 инструментов письма */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {TOOL_ORDER.map((toolId) => {
          const info = t.tools[toolId];
          const active = selectedTool === toolId;
          return (
            <button
              key={toolId}
              type="button"
              onClick={() => setSelectedTool(toolId)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-sky-600 bg-sky-50/80 dark:bg-sky-950/40 dark:border-sky-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {info.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                {info.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Редактор и результат */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass-surface rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="writing-assistant-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.tools[selectedTool].title}
            </label>

            {selectedTool === 'translate' && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="translate-target-select"
                  className="text-xs text-slate-500 dark:text-slate-400"
                >
                  {t.translateTargetLabel}
                </label>
                <select
                  id="translate-target-select"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                >
                  <option value="Russian">Russian (Русский)</option>
                  <option value="English">English</option>
                  <option value="Tajik">Tajik (Тоҷикӣ)</option>
                  <option value="Uzbek">Uzbek (Oʻzbekcha)</option>
                  <option value="Kazakh">Kazakh (Қазақша)</option>
                  <option value="Kyrgyz">Kyrgyz (Кыргызча)</option>
                </select>
              </div>
            )}
          </div>

          <textarea
            id="writing-assistant-input"
            rows={7}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder={t.inputPlaceholder}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          {awaitingConsent && (
            <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/40 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200">
                <Lock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{t.aiConsentNotice}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAwaitingConsent(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-300"
                >
                  {t.cancelAction}
                </button>
                <button
                  type="button"
                  onClick={() => void executeTool(true)}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                >
                  {t.grantConsentAndRun}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!aiAvailable || loading}
              onClick={handleRunClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold disabled:opacity-45 transition-opacity"
            >
              <Send className="w-4 h-4" />
              <span>
                {loading
                  ? state.uiLanguage === 'ru'
                    ? 'Обработка...'
                    : 'Processing...'
                  : t.runTool}
              </span>
            </button>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {t.outputLabel}
              </span>
              {usedProvider && (
                <span>
                  {state.uiLanguage === 'ru' ? 'Обработано:' : 'Processed via'}{' '}
                  {usedProvider}
                </span>
              )}
            </div>

            {resultText ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap min-h-[168px]">
                {resultText}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 min-h-[168px] flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400 gap-2">
                <Sparkles className="w-5 h-5 text-slate-400" />
                <span>
                  {state.uiLanguage === 'ru'
                    ? 'Выберите инструмент и нажмите «Выполнить».'
                    : 'Select one of the 12 writing tools and click Apply Tool.'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={!resultText}
              onClick={() => {
                if (!resultText) return;
                void navigator.clipboard?.writeText(resultText);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{t.copyResult}</span>
            </button>

            <button
              type="button"
              disabled={!resultText}
              onClick={() => onApplyToSandbox(resultText)}
              className="px-3.5 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold disabled:opacity-40"
            >
              {t.applyToEditor}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
