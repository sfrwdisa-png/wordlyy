import test from 'node:test';
import assert from 'node:assert/strict';
import {
  containsSensitiveData,
  detectLanguageOffline,
  getOfflineSuggestions,
  levenshteinDistance,
} from './offlineEngine';

test('levenshteinDistance computes edit distance accurately', () => {
  assert.equal(levenshteinDistance('kitten', 'sitting'), 3);
  assert.equal(levenshteinDistance('word', 'word'), 0);
  assert.equal(levenshteinDistance('teh', 'the'), 2);
});

test('detectLanguageOffline separates Russian Cyrillic and English Latin', () => {
  assert.equal(detectLanguageOffline('Привет коллеги', 'en'), 'ru');
  assert.equal(detectLanguageOffline('Hello team', 'ru'), 'en');
  assert.equal(detectLanguageOffline('12345', 'ru'), 'ru');
});

test('containsSensitiveData flags passwords and credit card patterns', () => {
  assert.equal(containsSensitiveData('4111 2222 3333 4444'), true);
  assert.equal(containsSensitiveData('my password is 123'), true);
  assert.equal(containsSensitiveData('Meeting scheduled for 14:00'), false);
});

test('getOfflineSuggestions prioritizes personal dictionary, phrases, and bigrams', () => {
  const baseSettings = {
    offlineSuggestions: true,
    nextWordPrediction: true,
    spellCorrection: true,
  };
  const dictionary = [
    {
      id: '1',
      word: 'wordsmith',
      language: 'en' as const,
      frequency: 10,
      addedAt: '2026-12-30T00:00:00Z',
    },
  ];
  const phrases = [
    {
      id: 'p1',
      shortcut: 'omw',
      text: 'On my way!',
      language: 'en' as const,
      usageCount: 5,
      createdAt: '2026-12-30T00:00:00Z',
    },
  ];

  // Prefix + phrase shortcut
  const phraseMatch = getOfflineSuggestions({
    textBeforeCursor: 'om',
    inputLanguage: 'en',
    dictionary,
    phrases,
    settings: baseSettings,
  });
  assert.equal(phraseMatch[0]?.word, 'On my way!');
  assert.equal(phraseMatch[0]?.kind, 'phrase');

  // Personal dictionary completion
  const dictMatch = getOfflineSuggestions({
    textBeforeCursor: 'words',
    inputLanguage: 'en',
    dictionary,
    phrases,
    settings: baseSettings,
  });
  assert.equal(dictMatch[0]?.word, 'wordsmith');
  assert.equal(dictMatch[0]?.kind, 'dictionary');

  // Bigram next-word prediction after space
  const nextWord = getOfflineSuggestions({
    textBeforeCursor: 'thank ',
    inputLanguage: 'en',
    dictionary,
    phrases,
    settings: baseSettings,
  });
  assert.equal(nextWord[0]?.word, 'you');
  assert.equal(nextWord[0]?.kind, 'next_word');

  // Typo correction in Russian
  const ruCorrection = getOfflineSuggestions({
    textBeforeCursor: 'превет',
    inputLanguage: 'ru',
    dictionary: [],
    phrases: [],
    settings: baseSettings,
  });
  assert.ok(ruCorrection.some((s) => s.word === 'привет'));
});

test('detectLanguageOffline and getOfflineSuggestions support Tajik (TG)', () => {
  const baseSettings = {
    offlineSuggestions: true,
    nextWordPrediction: true,
    spellCorrection: true,
  };

  // Detect Tajik via unique Cyrillic characters
  assert.equal(detectLanguageOffline('Субҳ бахайр дӯст', 'en'), 'tg');
  assert.equal(detectLanguageOffline('Салом', 'tg'), 'tg');

  // Prefix completion in Tajik
  const tgPrefix = getOfflineSuggestions({
    textBeforeCursor: 'ташак',
    inputLanguage: 'tg',
    dictionary: [],
    phrases: [],
    settings: baseSettings,
  });
  assert.equal(tgPrefix[0]?.word, 'ташаккур');

  // Next-word bigram prediction in Tajik
  const tgNext = getOfflineSuggestions({
    textBeforeCursor: 'салом ',
    inputLanguage: 'tg',
    dictionary: [],
    phrases: [],
    settings: baseSettings,
  });
  assert.equal(tgNext[0]?.word, 'дӯст');
  assert.equal(tgNext[0]?.kind, 'next_word');

  // Typo correction in Tajik
  const tgCorrection = getOfflineSuggestions({
    textBeforeCursor: 'раҳмад',
    inputLanguage: 'tg',
    dictionary: [],
    phrases: [],
    settings: baseSettings,
  });
  assert.ok(tgCorrection.some((s) => s.word === 'раҳмат'));
});
