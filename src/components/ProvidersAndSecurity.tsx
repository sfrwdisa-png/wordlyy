import React, { useState } from 'react';
import { Activity, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import type {
  AiProviderConfig,
  AiProviderId,
  AiRoutingState,
  WordlyAppState,
} from '../core/types';

interface AiProvidersViewProps {
  state: WordlyAppState;
  providers: AiProviderConfig[];
  onRefreshStatus: () => Promise<void>;
  onUpdateProviderModel: (id: AiProviderId, model: string) => void;
  onTestProvider: (id: AiProviderId) => Promise<void>;
  onUpdateRouting: (patch: Partial<AiRoutingState>) => void;
}

export const AiProvidersView: React.FC<AiProvidersViewProps> = ({
  state,
  providers,
  onRefreshStatus,
  onUpdateProviderModel,
  onTestProvider,
  onUpdateRouting,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const [testingId, setTestingId] = useState<AiProviderId | null>(null);

  const toggleBackup = (id: AiProviderId) => {
    const current = state.aiRouting.backupProviders;
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    onUpdateRouting({ backupProviders: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.screens.ai_providers}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isRu
              ? 'Модульная маршрутизация провайдеров, выбор моделей, резервный fallback и проверка соединения.'
              : 'Modular provider routing, model selection, optional backup fallback, and live connection diagnostics.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRefreshStatus()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isRu ? 'Обновить статусы' : 'Refresh Status'}</span>
        </button>
      </div>

      {/* Настройки маршрутизации */}
      <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label
            htmlFor="primary-provider-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            {isRu ? 'Основной провайдер' : 'Primary Provider'}
          </label>
          <select
            id="primary-provider-select"
            value={state.aiRouting.primaryProvider}
            onChange={(e) =>
              onUpdateRouting({ primaryProvider: e.target.value as AiProviderId })
            }
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.aiRouting.autoFallback}
            onChange={(e) =>
              onUpdateRouting({ autoFallback: e.target.checked })
            }
            className="h-4 w-4 accent-sky-600"
          />
          <span>
            {isRu
              ? 'Авто-переключение на резервный при сбое'
              : 'Optional fallback when primary is unavailable'}
          </span>
        </label>
      </div>

      {/* Список провайдеров */}
      <div className="space-y-3">
        {providers.map((p) => {
          const isPrimary = state.aiRouting.primaryProvider === p.id;
          const isBackup = state.aiRouting.backupProviders.includes(p.id);
          const statusLabel =
            p.status === 'ready'
              ? isRu
                ? 'Доступен'
                : 'Ready'
              : p.status === 'rate_limited'
              ? isRu
                ? 'Лимит запросов'
                : 'Rate Limited'
              : p.status === 'error'
              ? isRu
                ? 'Ошибка'
                : 'Error'
              : isRu
              ? 'Не настроен в секретах'
              : 'Not Configured';

          return (
            <div
              key={p.id}
              className="glass-surface rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {p.name}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      p.status === 'ready'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : p.status === 'rate_limited' || p.status === 'error'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {statusLabel}
                  </span>
                  {p.latencyMs !== undefined && (
                    <>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {p.latencyMs}ms
                      </span>
                    </>
                  )}
                </div>

                {p.lastError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {p.lastError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label={`${p.name} model`}
                  value={p.selectedModel}
                  onChange={(e) => onUpdateProviderModel(p.id, e.target.value)}
                  className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                >
                  {p.availableModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                {!isPrimary && (
                  <button
                    type="button"
                    onClick={() => toggleBackup(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isBackup
                        ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isBackup
                      ? isRu
                        ? 'Резервный'
                        : 'Backup On'
                      : isRu
                      ? 'В резерв'
                      : 'Set Backup'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={testingId === p.id}
                  onClick={() => {
                    setTestingId(p.id);
                    void onTestProvider(p.id).finally(() => setTestingId(null));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>
                    {testingId === p.id
                      ? isRu
                        ? 'Проверка...'
                        : 'Testing...'
                      : isRu
                      ? 'Тест связи'
                      : 'Test Connection'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface KeystoreSecurityViewProps {
  state: WordlyAppState;
  providers: AiProviderConfig[];
}

export const KeystoreSecurityView: React.FC<KeystoreSecurityViewProps> = ({
  state,
  providers,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.api_keys}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Учётные данные никогда не хранятся в исходном коде и не передаются в клиентский бандл браузера.'
            : 'Credentials are never hardcoded or exposed to the browser bundle. Server secrets power Web Studio; Android Keystore powers native builds.'}
        </p>
      </div>

      <div className="glass-surface rounded-2xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRu
                ? 'Серверная изоляция ключей (Web Studio) + Android Keystore (Mobile)'
                : 'Server-Side Secret Isolation (Web) + Android Keystore (Native)'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isRu
                ? 'В веб-среде запросы к Google Gemini и другим провайдерам проксируются через Express (/api/ai/writing-tool) с использованием серверных секретов окружения. В нативной сборке Android ключи шифруются через Android Keystore / EncryptedSharedPreferences.'
                : 'In this web studio, requests are proxied server-side via Express (/api/ai/writing-tool) using environment secrets. In the native Android app, user keys are protected by hardware-backed Android Keystore.'}
            </p>
          </div>
        </div>

        <div className="h-px bg-slate-200/70 dark:bg-slate-800" />

        <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {providers.map((p) => (
            <div
              key={p.id}
              className="py-3 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {p.name}
                  </div>
                  <div className="font-mono text-slate-500 dark:text-slate-400">
                    {p.id === 'gemini'
                      ? 'Server Secret: GEMINI_API_KEY'
                      : `Server Secret: ${p.id.toUpperCase()}_API_KEY`}
                  </div>
                </div>
              </div>
              <span
                className={`font-medium ${
                  p.status === 'ready'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {p.status === 'ready'
                  ? isRu
                    ? 'Активен на сервере'
                    : 'Bound on server'
                  : isRu
                  ? 'Ожидает секрет окружения'
                  : 'Not bound in env'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
