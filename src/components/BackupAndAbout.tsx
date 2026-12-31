import React, { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Upload } from 'lucide-react';
import {
  createEncryptedBackup,
  decryptAndValidateBackup,
  type EncryptedBackupEnvelope,
  validateBackupEnvelope,
} from '../core/cryptoBackup';
import {
  FLUTTER_TREE_SPEC,
  KOTLIN_IME_BLUEPRINT,
  WORDLY_ROADMAP,
} from '../core/flutterBlueprint';
import { getTranslations } from '../core/i18n';
import type { BackupReminderFrequency, WordlyAppState } from '../core/types';

interface BackupRestoreViewProps {
  state: WordlyAppState;
  onRestoreState: (next: WordlyAppState) => void;
  onUpdateReminder: (freq: BackupReminderFrequency) => void;
  onMarkBackupSaved: () => void;
}

export const BackupRestoreView: React.FC<BackupRestoreViewProps> = ({
  state,
  onRestoreState,
  onUpdateReminder,
  onMarkBackupSaved,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const [passphrase, setPassphrase] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<WordlyAppState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (passphrase.trim().length < 6) {
      setErrorMsg(
        isRu
          ? 'Пароль должен содержать минимум 6 символов.'
          : 'Passphrase must be at least 6 characters.'
      );
      return;
    }

    try {
      const envelope = await createEncryptedBackup(state, passphrase);
      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wordly-backup-${new Date().toISOString().slice(0, 10)}.wordly.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onMarkBackupSaved();
      setStatusMsg(
        isRu
          ? 'Зашифрованный файл резервной копии создан.'
          : 'Encrypted backup file created and downloaded.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as EncryptedBackupEnvelope;
      if (!validateBackupEnvelope(parsed)) {
        throw new Error(
          isRu
            ? 'Файл не прошёл проверку структуры WORDLY.'
            : 'Selected file failed WORDLY backup format validation.'
        );
      }
      if (passphrase.trim().length < 6) {
        throw new Error(
          isRu
            ? 'Введите пароль шифрования перед восстановлением.'
            : 'Enter the backup passphrase before restoring.'
        );
      }
      const restored = await decryptAndValidateBackup(parsed, passphrase);
      setPendingRestore(restored);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.backupTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t.backupSubtitle}
        </p>
      </div>

      <div className="glass-surface rounded-2xl p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="backup-passphrase"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {t.passphraseLabel}
            </label>
            <input
              id="backup-passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="backup-reminder-select"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {isRu ? 'Напоминания о резервном копировании' : 'Backup Reminders'}
            </label>
            <select
              id="backup-reminder-select"
              value={state.backupReminder}
              onChange={(e) =>
                onUpdateReminder(e.target.value as BackupReminderFrequency)
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="off">{isRu ? 'Отключены' : 'Off'}</option>
              <option value="daily">{isRu ? 'Ежедневно' : 'Daily'}</option>
              <option value="weekly">{isRu ? 'Еженедельно' : 'Weekly'}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportBackup}</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
            <Upload className="w-4 h-4" />
            <span>{t.importBackup}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.wordly"
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
          </label>
        </div>

        {state.lastBackupAt && (
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {isRu ? 'Последняя копия:' : 'Last backup:'}{' '}
            {new Date(state.lastBackupAt).toLocaleString()}
          </p>
        )}

        {statusMsg && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Модальное подтверждение перед перезаписью данных */}
      {pendingRestore && (
        <div
          role="dialog"
          aria-modal="true"
          className="glass-surface rounded-2xl p-5 border border-amber-300 dark:border-amber-700 space-y-3"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.confirmRestoreTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t.confirmRestoreBody} (
            {pendingRestore.dictionary.length}{' '}
            {isRu ? 'слов' : 'words'}, {pendingRestore.phrases.length}{' '}
            {isRu ? 'фраз' : 'phrases'})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onRestoreState(pendingRestore);
                setPendingRestore(null);
                setStatusMsg(
                  isRu
                    ? 'Данные успешно восстановлены из проверенной копии.'
                    : 'Backup validated and restored.'
                );
              }}
              className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold"
            >
              {t.confirmRestoreAction}
            </button>
            <button
              type="button"
              onClick={() => setPendingRestore(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              {t.cancelAction}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface AboutWordlyViewProps {
  state: WordlyAppState;
}

export const AboutWordlyView: React.FC<AboutWordlyViewProps> = ({ state }) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.about}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Честный статус среды разработки, дорожная карта 8 фаз и спецификация Flutter/Kotlin InputMethodService.'
            : 'Honest environment inspection report, 8-phase roadmap, and Flutter/Kotlin InputMethodService blueprint.'}
        </p>
      </div>

      {/* Отчёт о среде выполнения */}
      <div className="glass-surface rounded-2xl p-5 space-y-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {isRu
            ? 'Проверка среды (Environment Inspection)'
            : 'Environment Inspection'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isRu
            ? 'В текущем Linux-контейнере установлены Node.js, TypeScript, Vite, React, Three.js и Express; Flutter SDK, Dart и Android SDK отсутствуют. Поэтому интерактивный прототип Фаз 1–7 (включая 3D-студию, офлайн-движок и ИИ-ассистент) реализован как полнофункциональное веб-приложение, а нативный Kotlin InputMethodService честно зафиксирован как архитектурная спецификация для сборки в Android Studio.'
            : 'This container provides Node.js, TypeScript, Vite, React, Three.js, and Express; Flutter SDK, Dart, and Android SDK are not installed. Therefore Phases 1–7 run live in this Web Studio while the native Kotlin InputMethodService is provided as an explicit Phase 3 architectural blueprint.'}
        </p>
      </div>

      {/* Дорожная карта 8 фаз */}
      <div className="glass-surface rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        {WORDLY_ROADMAP.map((phase) => (
          <div
            key={phase.phase}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                0{phase.phase}. {isRu ? phase.titleRu : phase.titleEn}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isRu ? phase.summaryRu : phase.summaryEn}
              </p>
            </div>
            <span
              className={`text-xs font-medium shrink-0 ${
                phase.status === 'implemented_in_web_studio'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : phase.status === 'architecture_ready'
                  ? 'text-sky-700 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {phase.status === 'implemented_in_web_studio'
                ? isRu
                  ? 'Работает в Web Studio'
                  : 'Active in Web Studio'
                : phase.status === 'architecture_ready'
                ? isRu
                  ? 'Спецификация Kotlin'
                  : 'Kotlin Spec Ready'
                : isRu
                ? 'Запланировано'
                : 'Planned'}
            </span>
          </div>
        ))}
      </div>

      {/* Структура Flutter + Kotlin проекта */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass-surface rounded-2xl p-4 space-y-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Flutter + Android Modular Architecture
          </h3>
          <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto leading-relaxed">
            {FLUTTER_TREE_SPEC}
          </pre>
        </div>

        <div className="glass-surface rounded-2xl p-4 space-y-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Kotlin InputMethodService Blueprint (Phase 3)
          </h3>
          <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto leading-relaxed">
            {KOTLIN_IME_BLUEPRINT}
          </pre>
        </div>
      </div>
    </div>
  );
};
