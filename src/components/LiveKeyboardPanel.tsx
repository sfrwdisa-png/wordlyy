import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Clipboard,
  Copy,
  Delete,
  Globe,
  Lock,
  Monitor,
  Smile,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getTranslations } from '../core/i18n';
import {
  EMOJI_CATALOG,
  getAlphaRowsForLanguage,
  KEYBOARD_THEMES,
  NUMBER_ROW,
  SYMBOL_ROWS,
} from '../core/keyboardLayouts';
import {
  containsSensitiveData,
  detectLanguageOffline,
  getOfflineSuggestions,
} from '../core/offlineEngine';
import type { InputLanguage, WordlyAppState } from '../core/types';
import { DeskWorkspace3D } from './three/DeskWorkspace3D';

interface LiveKeyboardPanelProps {
  state: WordlyAppState;
  editorText: string;
  onChangeEditorText: (val: string) => void;
  onChangeInputLanguage: (lang: InputLanguage) => void;
  onAddWordToDictionary: (word: string, lang: InputLanguage) => void;
  onCommitHistoryEntry: (text: string, lang: InputLanguage, isSensitiveField: boolean) => void;
  onCopyToClipboard: (text: string) => void;
  onSendToWritingAssistant: (text: string) => void;
  onOpenStudio3D: () => void;
}

type KeyboardSubPanel = 'letters' | 'symbols' | 'emoji' | 'clipboard' | 'phrases';

const INPUT_LANG_CYCLE: InputLanguage[] = ['en', 'ru', 'tg'];

function nextInputLanguage(current: InputLanguage): InputLanguage {
  const idx = INPUT_LANG_CYCLE.indexOf(current);
  return INPUT_LANG_CYCLE[(idx + 1) % INPUT_LANG_CYCLE.length];
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(226, 232, 240, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const LiveKeyboardPanel: React.FC<LiveKeyboardPanelProps> = ({
  state,
  editorText,
  onChangeEditorText,
  onChangeInputLanguage,
  onAddWordToDictionary,
  onCommitHistoryEntry,
  onCopyToClipboard,
  onSendToWritingAssistant,
  onOpenStudio3D,
}) => {
  const t = getTranslations(state.uiLanguage);
  const [shiftActive, setShiftActive] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [subPanel, setSubPanel] = useState<KeyboardSubPanel>('letters');
  const [sensitiveField, setSensitiveField] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState(false);
  const [savedWordBanner, setSavedWordBanner] = useState<string | null>(null);
  const [showDesk3D, setShowDesk3D] = useState(true);
  const [lastTriggeredKey, setLastTriggeredKey] = useState<{
    token: number;
    key: string;
  } | null>(null);

  const pulse3DKey = (key: string) => {
    setLastTriggeredKey({ token: Date.now() + Math.random(), key });
  };

  const detectedLang = useMemo(
    () => detectLanguageOffline(editorText, state.inputLanguage),
    [editorText, state.inputLanguage]
  );

  const sensitiveDetected = useMemo(
    () => sensitiveField || containsSensitiveData(editorText),
    [sensitiveField, editorText]
  );

  const suggestions = useMemo(() => {
    if (sensitiveDetected) return [];
    return getOfflineSuggestions({
      textBeforeCursor: editorText,
      inputLanguage: state.inputLanguage,
      dictionary: state.dictionary,
      phrases: state.phrases,
      settings: state.keyboardSettings,
    });
  }, [
    editorText,
    state.inputLanguage,
    state.dictionary,
    state.phrases,
    state.keyboardSettings,
    sensitiveDetected,
  ]);

  const activeTheme = KEYBOARD_THEMES[state.keyboardTheme];
  const isUpper = shiftActive || capsLock;
  const rows =
    subPanel === 'symbols'
      ? SYMBOL_ROWS
      : getAlphaRowsForLanguage(state.inputLanguage);

  const insertText = (chunk: string, keySignal?: string) => {
    const next = editorText + chunk;
    onChangeEditorText(next);
    if (keySignal) {
      pulse3DKey(keySignal);
    } else if (chunk === ' ') {
      pulse3DKey('space');
    } else if (chunk.length === 1) {
      pulse3DKey(chunk.toLowerCase());
    }
    if (shiftActive && !capsLock) {
      setShiftActive(false);
    }
  };

  const handleKeyPress = (key: string) => {
    if (key === 'SHIFT') {
      pulse3DKey('shift');
      if (shiftActive && !capsLock) {
        setCapsLock(true);
      } else if (capsLock) {
        setCapsLock(false);
        setShiftActive(false);
      } else {
        setShiftActive(true);
      }
      return;
    }
    if (key === 'BACKSPACE') {
      pulse3DKey('backspace');
      onChangeEditorText(editorText.slice(0, -1));
      return;
    }
    const char = isUpper && key.length === 1 ? key.toUpperCase() : key;
    insertText(char, key.toLowerCase());
  };

  const applySuggestion = (word: string) => {
    const endsWithSpace = /\s$/.test(editorText) || editorText.length === 0;
    if (endsWithSpace) {
      onChangeEditorText(editorText + word + ' ');
    } else {
      const updated = editorText.replace(/[^\s]+$/, word + ' ');
      onChangeEditorText(updated);
    }
    pulse3DKey('space');
    if (state.keyboardSettings.autoCapitalize && /[.!?]\s*$/.test(word)) {
      setShiftActive(true);
    }
  };

  const handleEnter = () => {
    if (editorText.trim()) {
      onCommitHistoryEntry(editorText.trim(), detectedLang, sensitiveDetected);
    }
    insertText('\n', 'enter');
    if (state.keyboardSettings.autoCapitalize) {
      setShiftActive(true);
    }
  };

  // Обработка нажатия клавиш прямо на 3D-клавиатуре в сцене рабочего стола
  const handleVirtual3DKeyPress = (keyId: string, label: string) => {
    if (keyId === 'backspace') {
      onChangeEditorText(editorText.slice(0, -1));
      return;
    }
    if (keyId === 'enter') {
      handleEnter();
      return;
    }
    if (keyId === 'space') {
      insertText(' ', 'space');
      return;
    }
    if (keyId === 'tab') {
      insertText('  ', 'tab');
      return;
    }
    if (keyId === 'shift') {
      setShiftActive((s) => !s);
      return;
    }
    if (keyId === 'caps') {
      onChangeInputLanguage(nextInputLanguage(state.inputLanguage));
      return;
    }
    if (keyId === 'sym') {
      setSubPanel((p) => (p === 'symbols' ? 'letters' : 'symbols'));
      return;
    }
    if (keyId === 'ai') {
      onSendToWritingAssistant(editorText);
      return;
    }
    if (['esc', 'ctrl', 'alt', 'up', 'down', 'left', 'right'].includes(keyId)) {
      return;
    }
    const ch = label.length === 1 ? (isUpper ? label.toUpperCase() : label.toLowerCase()) : '';
    if (ch) {
      insertText(ch, keyId);
    }
  };

  const handleAddLastWord = () => {
    const lastWord = editorText
      .trim()
      .split(/\s+/)
      .pop()
      ?.replace(/[.,!?;:"'()]+/g, '');
    if (!lastWord || lastWord.length < 2) return;
    onAddWordToDictionary(lastWord, detectedLang);
    setSavedWordBanner(lastWord);
    window.setTimeout(() => setSavedWordBanner(null), 1800);
  };

  const keyHeightClass =
    state.keyboardSettings.keyHeightScale === 'compact'
      ? 'h-10'
      : state.keyboardSettings.keyHeightScale === 'tall'
      ? 'h-13'
      : 'h-11';

  const spaceLabel =
    state.inputLanguage === 'tg'
      ? 'Тоҷикӣ · Фосила'
      : state.inputLanguage === 'ru'
      ? 'Русский · Пробел'
      : 'English · Space';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.liveSandboxTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.liveSandboxSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowDesk3D((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
              showDesk3D
                ? 'bg-sky-600 text-white border-sky-600'
                : 'glass-surface text-slate-700 dark:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>
              {state.uiLanguage === 'ru'
                ? showDesk3D
                  ? '3D-Компьютер: Вкл'
                  : '3D-Компьютер: Выкл'
                : showDesk3D
                ? '3D Desk PC: On'
                : '3D Desk PC: Off'}
            </span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sensitiveField}
              onChange={(e) => setSensitiveField(e.target.checked)}
              className="h-4 w-4 accent-amber-600"
            />
            <span>{t.sensitiveFieldToggle}</span>
          </label>
        </div>
      </div>

      {/* Интерактивный 3D-компьютер на рабочем столе с живым экраном */}
      {showDesk3D && (
        <DeskWorkspace3D
          uiLanguage={state.uiLanguage}
          inputLanguage={state.inputLanguage}
          themeMode={state.themeMode}
          keyboardTheme={state.keyboardTheme}
          editorText={editorText}
          suggestions={suggestions}
          sensitiveMode={sensitiveDetected}
          lastTriggeredKey={lastTriggeredKey}
          onVirtual3DKeyPress={handleVirtual3DKeyPress}
          onOpenFullStudio={onOpenStudio3D}
        />
      )}

      {/* Стеклянное поле ввода текста */}
      <div className="glass-surface rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              {t.detectedLang}: {detectedLang.toUpperCase()}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {editorText.length}{' '}
              {state.uiLanguage === 'ru' ? 'симв.' : 'chars'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {state.uiLanguage === 'ru' ? activeTheme.nameRu : activeTheme.nameEn}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddLastWord}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/60 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{savedWordBanner ? `+ ${savedWordBanner}` : t.addToDictionary}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!editorText) return;
                onCopyToClipboard(editorText);
                setCopiedBanner(true);
                window.setTimeout(() => setCopiedBanner(false), 1500);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/60 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedBanner ? 'OK' : t.copyEditor}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeEditorText('')}
              aria-label={t.clearEditor}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/60 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearEditor}</span>
            </button>

            <button
              type="button"
              onClick={() => onSendToWritingAssistant(editorText)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.openInAssistant}</span>
            </button>
          </div>
        </div>

        {sensitiveDetected && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{t.sensitiveFieldWarning}</span>
          </div>
        )}

        <label htmlFor="wordly-sandbox-input" className="sr-only">
          {t.liveSandboxTitle}
        </label>
        <textarea
          id="wordly-sandbox-input"
          rows={3}
          value={editorText}
          onChange={(e) => {
            const nextVal = e.target.value;
            const addedChar =
              nextVal.length > editorText.length
                ? nextVal[nextVal.length - 1]
                : 'backspace';
            pulse3DKey(addedChar === ' ' ? 'space' : addedChar.toLowerCase());
            onChangeEditorText(nextVal);
          }}
          placeholder={
            state.uiLanguage === 'ru'
              ? 'Начните печатать — текст сразу отобразится на экране 3D-компьютера...'
              : 'Type here — live text mirrors onto the 3D desk computer screen...'
          }
          className={`w-full rounded-xl border border-white/70 dark:border-slate-700/70 bg-white/65 dark:bg-slate-950/65 px-4 py-2.5 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            sensitiveField ? 'font-mono tracking-wider' : ''
          }`}
        />
      </div>

      {/* Стеклянная интерактивная клавиатура WORDLY (Liquid Glass) */}
      <div
        className="glass-keyboard-shell rounded-2xl p-3 md:p-4 transition-colors"
        style={{
          backgroundColor:
            state.themeMode === 'dark'
              ? 'rgba(15, 23, 42, 0.66)'
              : hexToRgba(activeTheme.chassisHex, 0.62),
        }}
        data-testid="virtual-keyboard"
      >
        {/* Полоса подсказок и переключения панелей */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-400/25">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 min-h-[34px]">
            {suggestions.length === 0 ? (
              <span className="text-xs px-2 text-slate-700 dark:text-slate-300">
                {sensitiveDetected ? t.sensitiveFieldWarning : t.noSuggestions}
              </span>
            ) : (
              suggestions.map((s) => (
                <button
                  key={`${s.kind}-${s.word}`}
                  type="button"
                  onClick={() => applySuggestion(s.word)}
                  className="glass-key px-3 py-1.5 rounded-lg text-xs font-medium text-slate-900 dark:text-slate-100 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0"
                >
                  {s.word}
                </button>
              ))
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSubPanel(subPanel === 'emoji' ? 'letters' : 'emoji')
              }
              aria-label={t.emojiPanel}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                subPanel === 'emoji'
                  ? 'bg-sky-600 text-white'
                  : 'glass-key text-slate-700 dark:text-slate-200'
              }`}
            >
              <Smile className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.emojiPanel}</span>
            </button>

            {state.keyboardSettings.clipboardShortcuts && (
              <button
                type="button"
                onClick={() =>
                  setSubPanel(subPanel === 'clipboard' ? 'letters' : 'clipboard')
                }
                aria-label={t.clipboardPanel}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                  subPanel === 'clipboard'
                    ? 'bg-sky-600 text-white'
                    : 'glass-key text-slate-700 dark:text-slate-200'
                }`}
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.clipboardPanel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setSubPanel(subPanel === 'phrases' ? 'letters' : 'phrases')
              }
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                subPanel === 'phrases'
                  ? 'bg-sky-600 text-white'
                  : 'glass-key text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.phrasesPanel}
            </button>
          </div>
        </div>

        {/* Панель эмодзи */}
        {subPanel === 'emoji' && (
          <div className="space-y-3 py-2">
            {EMOJI_CATALOG.map((cat) => (
              <div key={cat.categoryEn}>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {state.uiLanguage === 'ru' ? cat.categoryRu : cat.categoryEn}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.items.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertText(emoji)}
                      className="glass-key w-10 h-10 rounded-lg text-lg hover:scale-105 transition-transform"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Панель буфера обмена */}
        {subPanel === 'clipboard' && (
          <div className="space-y-2 py-2">
            {state.clipboard.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400 py-4 text-center">
                {state.uiLanguage === 'ru'
                  ? 'Буфер обмена пуст'
                  : 'Clipboard history is empty'}
              </p>
            ) : (
              state.clipboard.map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => {
                    insertText(clip.text);
                    setSubPanel('letters');
                  }}
                  className="glass-key w-full text-left px-3.5 py-2.5 rounded-xl text-xs text-slate-900 dark:text-slate-100 hover:ring-1 hover:ring-sky-500 transition-all"
                >
                  {clip.text}
                </button>
              ))
            )}
          </div>
        )}

        {/* Панель быстрых фраз */}
        {subPanel === 'phrases' && (
          <div className="grid sm:grid-cols-2 gap-2 py-2">
            {state.phrases.map((phrase) => (
              <button
                key={phrase.id}
                type="button"
                onClick={() => {
                  insertText(phrase.text + ' ');
                  setSubPanel('letters');
                }}
                className="glass-key text-left px-3.5 py-2.5 rounded-xl hover:ring-1 hover:ring-sky-500 transition-all"
              >
                <div className="text-xs font-mono text-sky-700 dark:text-sky-400">
                  /{phrase.shortcut}
                </div>
                <div className="text-xs text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                  {phrase.text}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Основная клавиатура (буквы или символы) */}
        {(subPanel === 'letters' || subPanel === 'symbols') && (
          <div className="space-y-1.5">
            {subPanel === 'letters' && state.keyboardSettings.showNumberRow && (
              <div className="grid grid-cols-10 gap-1.5">
                {NUMBER_ROW.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => insertText(num, num)}
                    className="glass-key h-9 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 active:translate-y-0.5 transition-transform"
                  >
                    {num}
                  </button>
                ))}
              </div>
            )}

            {rows.map((row, rowIdx) => (
              <div key={rowIdx} className="flex items-center justify-center gap-1.5">
                {row.map((key) => {
                  const isSpecial = key === 'SHIFT' || key === 'BACKSPACE';
                  const display =
                    key === 'SHIFT'
                      ? capsLock
                        ? 'CAPS'
                        : '⇧'
                      : key === 'BACKSPACE'
                      ? '⌫'
                      : isUpper
                      ? key.toUpperCase()
                      : key;

                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={key}
                      onClick={() => handleKeyPress(key)}
                      className={`${keyHeightClass} ${
                        isSpecial ? 'px-3.5 min-w-[48px]' : 'flex-1 min-w-[26px]'
                      } rounded-lg font-medium text-sm active:translate-y-0.5 transition-all flex items-center justify-center ${
                        key === 'SHIFT' && isUpper
                          ? 'bg-sky-600 text-white shadow-sm'
                          : isSpecial
                          ? 'bg-slate-200/75 dark:bg-slate-700/80 border border-white/60 dark:border-slate-600/60 text-slate-900 dark:text-slate-100'
                          : 'glass-key text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {key === 'BACKSPACE' ? (
                        <Delete className="w-4 h-4" />
                      ) : (
                        display
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Нижний ряд: 123, Язык (EN / RU / TG), Пробел, Точка, Enter */}
            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() =>
                  setSubPanel(subPanel === 'symbols' ? 'letters' : 'symbols')
                }
                className="h-11 px-3.5 rounded-lg text-xs font-semibold bg-slate-200/75 dark:bg-slate-700/80 border border-white/60 dark:border-slate-600/60 text-slate-900 dark:text-slate-100 whitespace-nowrap"
              >
                {subPanel === 'symbols' ? 'ABC' : t.symbolsPanel}
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeInputLanguage(nextInputLanguage(state.inputLanguage))
                }
                aria-label={t.inputLangLabel}
                title={
                  state.uiLanguage === 'ru'
                    ? 'Переключить язык (EN / RU / TG)'
                    : 'Switch input language (EN / RU / TG)'
                }
                className="h-11 px-3 rounded-lg text-xs font-semibold bg-slate-200/75 dark:bg-slate-700/80 border border-white/60 dark:border-slate-600/60 text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{state.inputLanguage.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={() => insertText(' ', 'space')}
                className="glass-key h-11 flex-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 active:translate-y-0.5 transition-transform"
              >
                {spaceLabel}
              </button>

              <button
                type="button"
                onClick={() => insertText(',', ',')}
                className="glass-key h-11 w-10 rounded-lg text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                ,
              </button>

              <button
                type="button"
                onClick={() => insertText('.', '.')}
                className="glass-key h-11 w-10 rounded-lg text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                .
              </button>

              <button
                type="button"
                onClick={handleEnter}
                className="h-11 px-4 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shadow-sm"
              >
                Enter
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
