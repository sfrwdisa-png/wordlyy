import React, { useMemo, useState } from 'react';
import { Check, EyeOff, Lock, Search, Trash2 } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import type {
  HistoryEntry,
  PrivacyPresetId,
  PrivacySettings,
  RetentionPeriod,
  WordlyAppState,
} from '../core/types';

interface TextHistoryViewProps {
  state: WordlyAppState;
  onToggleHistory: (enabled: boolean) => void;
  onChangeRetention: (period: RetentionPeriod) => void;
  onDeleteEntry: (id: string) => void;
  onDeleteDay: (dateKey: string) => void;
  onDeleteAll: () => void;
}

const RETENTION_OPTIONS: Array<{ value: RetentionPeriod; en: string; ru: string }> = [
  { value: '1h', en: '1 hour', ru: '1 час' },
  { value: '24h', en: '24 hours', ru: '24 часа' },
  { value: '2d', en: '2 days', ru: '2 дня' },
  { value: '7d', en: '7 days', ru: '7 дней' },
  { value: '30d', en: '30 days', ru: '30 дней' },
  { value: '1y', en: '1 year', ru: '1 год' },
  { value: 'never', en: 'Never delete automatically', ru: 'Никогда не удалять автоматически' },
];

export const TextHistoryView: React.FC<TextHistoryViewProps> = ({
  state,
  onToggleHistory,
  onChangeRetention,
  onDeleteEntry,
  onDeleteDay,
  onDeleteAll,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const [query, setQuery] = useState('');

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = state.history.filter((h) =>
      h.text.toLowerCase().includes(q)
    );
    const map = new Map<string, HistoryEntry[]>();
    for (const item of filtered) {
      const dateKey = item.createdAt.slice(0, 10);
      const list = map.get(dateKey) ?? [];
      list.push(item);
      map.set(dateKey, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [state.history, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.screens.text_history}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isRu
              ? 'Опциональное локальное хранение. Пароли, банковские поля и Приватный режим исключаются автоматически.'
              : 'Optional local-only storage. Passwords, banking fields, and Private Mode are never recorded.'}
          </p>
        </div>

        {state.privacySettings.historyEnabled && (
          <button
            type="button"
            onClick={() => onToggleHistory(false)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {t.disableHistoryBtn}
          </button>
        )}
      </div>

      {!state.privacySettings.historyEnabled ? (
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.historyDisabledTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                {t.historyDisabledDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleHistory(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
          >
            {t.enableHistoryBtn}
          </button>
        </div>
      ) : (
        <>
          <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label
                htmlFor="retention-select"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {t.retentionLabel}
              </label>
              <select
                id="retention-select"
                value={state.privacySettings.retentionPeriod}
                onChange={(e) =>
                  onChangeRetention(e.target.value as RetentionPeriod)
                }
                className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5"
              >
                {RETENTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {isRu ? opt.ru : opt.en}
                  </option>
                ))}
              </select>
            </div>

            {state.history.length > 0 && (
              <button
                type="button"
                onClick={onDeleteAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.deleteAllHistory}</span>
              </button>
            )}
          </div>

          <div className="glass-surface rounded-2xl overflow-hidden">
            <div className="p-3 border-b border-slate-200/70 dark:border-slate-800 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <label htmlFor="history-search" className="sr-only">
                {t.searchHistoryPlaceholder}
              </label>
              <input
                id="history-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchHistoryPlaceholder}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            {grouped.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {isRu
                  ? 'Записей пока нет. Нажмите Enter в песочнице клавиатуры, чтобы сохранить фрагмент.'
                  : 'No saved history entries yet. Press Enter in the keyboard sandbox to record a text entry.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {grouped.map(([dateKey, entries]) => (
                  <div key={dateKey} className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {dateKey} · {entries.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteDay(dateKey)}
                        className="text-rose-600 dark:text-rose-400 hover:underline"
                      >
                        {isRu ? 'Удалить день' : 'Delete day'}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {entries.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-3 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                              {entry.text}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                              {new Date(entry.createdAt).toLocaleTimeString()} ·{' '}
                              {entry.language.toUpperCase()} · {entry.source}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            aria-label={`Delete entry '${entry.text.slice(0, 20)}'`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

interface PrivacySettingsViewProps {
  state: WordlyAppState;
  onSelectPreset: (preset: PrivacyPresetId) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
}

export const PrivacySettingsView: React.FC<PrivacySettingsViewProps> = ({
  state,
  onSelectPreset,
  onUpdatePrivacy,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const p = state.privacySettings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.privacy_settings}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Переключение пресета никогда не включает запись истории или облачный ИИ без вашего явного действия.'
            : 'Switching presets never silently enables history recording or cloud AI processing.'}
        </p>
      </div>

      {/* 3 пресета */}
      <div className="grid md:grid-cols-3 gap-3">
        {(
          [
            { id: 'minimal', title: 'Minimal', desc: t.presetMinimalDesc },
            { id: 'smart', title: 'Smart', desc: t.presetSmartDesc },
            { id: 'manual', title: 'Manual', desc: t.presetManualDesc },
          ] as const
        ).map((item) => {
          const active = p.preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPreset(item.id)}
              className={`p-4 rounded-2xl border text-left transition-colors ${
                active
                  ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </span>
                {active && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      <div className="glass-surface rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
          <div className="flex items-start gap-3">
            <EyeOff className="w-4 h-4 text-sky-600 dark:text-sky-400 mt-1 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {isRu ? 'Приватный режим (Инкогнито)' : 'Private Mode (Incognito)'}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isRu
                  ? 'Приостанавливает запись истории и пополнение словаря для текущей сессии.'
                  : 'Pauses history recording and vocabulary learning for the active session.'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={p.privateMode}
            onChange={(e) => onUpdatePrivacy({ privateMode: e.target.checked })}
            className="mt-1 h-4 w-4 accent-sky-600"
          />
        </label>

        <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRu
                ? 'Защита паролей и банковских полей'
                : 'Sensitive Field Guard (Passwords & Cards)'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isRu
                ? 'Блокирует подсказки, историю и отправку в ИИ при обнаружении номеров карт или паролей.'
                : 'Automatically blocks history capture and AI transmission when card numbers or credentials are detected.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={p.sensitiveFieldGuard}
            onChange={(e) =>
              onUpdatePrivacy({ sensitiveFieldGuard: e.target.checked })
            }
            className="mt-1 h-4 w-4 accent-sky-600"
          />
        </label>

        <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRu
                ? 'Разрешить AI-ассистент по явному клику'
                : 'Allow AI Writing Mode'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isRu
                ? 'При выключении приложение работает исключительно в автономном режиме.'
                : 'When disabled, WORDLY operates exclusively in Offline Mode.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={p.allowAiMode}
            onChange={(e) => onUpdatePrivacy({ allowAiMode: e.target.checked })}
            className="mt-1 h-4 w-4 accent-sky-600"
          />
        </label>

        <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRu
                ? 'Запрашивать подтверждение перед отправкой текста в ИИ'
                : 'Require explicit consent prompt before AI send'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isRu
                ? 'Показывает диалог подтверждения перед каждым запросом к провайдеру.'
                : 'Shows an explicit confirmation gate before transmitting text.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={p.aiExplicitConsentRequired}
            onChange={(e) =>
              onUpdatePrivacy({ aiExplicitConsentRequired: e.target.checked })
            }
            className="mt-1 h-4 w-4 accent-sky-600"
          />
        </label>
      </div>
    </div>
  );
};
