import React, { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { getTranslations } from '../core/i18n';
import type { InputLanguage, WordlyAppState } from '../core/types';

interface DictionaryViewProps {
  state: WordlyAppState;
  onAddWord: (word: string, language: InputLanguage) => void;
  onDeleteWord: (id: string) => void;
}

export const PersonalDictionaryView: React.FC<DictionaryViewProps> = ({
  state,
  onAddWord,
  onDeleteWord,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const [word, setWord] = useState('');
  const [lang, setLang] = useState<InputLanguage>(state.inputLanguage);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = word.trim();
    if (cleaned.length < 2) {
      setError(
        isRu
          ? 'Слово должно содержать минимум 2 символа.'
          : 'Word must be at least 2 characters.'
      );
      return;
    }
    if (/\s/.test(cleaned)) {
      setError(
        isRu
          ? 'Для фраз из нескольких слов используйте раздел «Быстрые фразы».'
          : 'Use Saved Phrases for multi-word snippets.'
      );
      return;
    }
    setError(null);
    onAddWord(cleaned, lang);
    setWord('');
  };

  const filtered = state.dictionary.filter((d) =>
    d.word.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.personal_dictionary}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Сохранённые слова получают повышенный приоритет в офлайн-подсказках клавиатуры.'
            : 'Saved words receive priority weighting in the offline prediction strip.'}
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="glass-surface rounded-2xl p-4 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[200px]">
          <label
            htmlFor="dict-word-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {isRu ? 'Новое слово' : 'New word'}
          </label>
          <input
            id="dict-word-input"
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder={isRu ? 'Например: нейросеть' : 'e.g. architecture'}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="dict-lang-select"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {isRu ? 'Язык' : 'Language'}
          </label>
          <select
            id="dict-lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as InputLanguage)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="tg">TG</option>
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>{isRu ? 'Добавить' : 'Add Word'}</span>
        </button>

        {error && (
          <p className="w-full text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </form>

      <div className="glass-surface rounded-2xl overflow-hidden">
        <div className="p-3 border-b border-slate-200/70 dark:border-slate-800 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <label htmlFor="dict-search" className="sr-only">
            Search dictionary
          </label>
          <input
            id="dict-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isRu ? 'Поиск по словарю...' : 'Search dictionary...'}
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {isRu ? 'Слова не найдены.' : 'No matching words in personal dictionary.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {entry.word}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {entry.language.toUpperCase()} ·{' '}
                    {isRu ? 'частота' : 'freq'} {entry.frequency}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteWord(entry.id)}
                  aria-label={`Delete '${entry.word}'`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SavedPhrasesViewProps {
  state: WordlyAppState;
  onAddPhrase: (shortcut: string, text: string, language: InputLanguage) => void;
  onDeletePhrase: (id: string) => void;
}

export const SavedPhrasesView: React.FC<SavedPhrasesViewProps> = ({
  state,
  onAddPhrase,
  onDeletePhrase,
}) => {
  const isRu = state.uiLanguage === 'ru';
  const t = getTranslations(state.uiLanguage);
  const [shortcut, setShortcut] = useState('');
  const [phraseText, setPhraseText] = useState('');
  const [lang, setLang] = useState<InputLanguage>(state.inputLanguage);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (shortcut.trim().length < 2 || phraseText.trim().length < 3) {
      setError(
        isRu
          ? 'Укажите короткий код (от 2 букв) и текст фразы.'
          : 'Provide a shortcut (min 2 chars) and phrase text.'
      );
      return;
    }
    setError(null);
    onAddPhrase(shortcut.trim().toLowerCase(), phraseText.trim(), lang);
    setShortcut('');
    setPhraseText('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.screens.saved_phrases}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {isRu
            ? 'Введите код сокращения на клавиатуре или выберите фразу из панели быстрых ответов.'
            : 'Type a shortcut on the keyboard or insert directly from the Phrases tray.'}
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="glass-surface rounded-2xl p-4 grid sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-3">
          <label
            htmlFor="phrase-shortcut"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {isRu ? 'Код (шорткат)' : 'Shortcut'}
          </label>
          <input
            id="phrase-shortcut"
            type="text"
            value={shortcut}
            onChange={(e) => setShortcut(e.target.value)}
            placeholder="omw / спс"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>

        <div className="sm:col-span-6">
          <label
            htmlFor="phrase-body"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {isRu ? 'Полный текст фразы' : 'Full Phrase'}
          </label>
          <input
            id="phrase-body"
            type="text"
            value={phraseText}
            onChange={(e) => setPhraseText(e.target.value)}
            placeholder={
              isRu
                ? 'Буду на месте через 10 минут.'
                : 'I will be there in 10 minutes.'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-3 flex gap-2">
          <select
            aria-label="Phrase language"
            value={lang}
            onChange={(e) => setLang(e.target.value as InputLanguage)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="tg">TG</option>
          </select>

          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>{isRu ? 'Сохранить' : 'Save'}</span>
          </button>
        </div>

        {error && (
          <p className="sm:col-span-12 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}
      </form>

      <div className="glass-surface rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        {state.phrases.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {isRu ? 'Нет сохранённых фраз.' : 'No saved phrases yet.'}
          </div>
        ) : (
          state.phrases.map((p) => (
            <div
              key={p.id}
              className="p-4 flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                    /{p.shortcut}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    · {p.language.toUpperCase()} · {p.usageCount}{' '}
                    {isRu ? 'исп.' : 'uses'}
                  </span>
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100 mt-0.5">
                  {p.text}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeletePhrase(p.id)}
                aria-label={`Delete phrase '${p.shortcut}'`}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
