import type { InputLanguage, KeyboardThemeConfig, KeyboardThemeId } from './types';

// Конфигурация раскладок клавиатуры (QWERTY, ЙЦУКЕН, цифры/символы, эмодзи) и тем оформления.

export const KEYBOARD_THEMES: Record<KeyboardThemeId, KeyboardThemeConfig> = {
  liquid_glass: {
    id: 'liquid_glass',
    nameEn: 'Liquid Glass',
    nameRu: 'Жидкое стекло',
    descriptionEn: 'Translucent crystalline keycaps with anodized silver bezel and sky specular trim.',
    descriptionRu: 'Полупрозрачные клавиши с анодированной рамкой и мягкими бликами.',
    chassisHex: '#e2e8f0',
    keycapHex: '#f8fafc',
    accentHex: '#0284c7',
    legendHex: '#0f172a',
    finishType: 'glass',
  },
  obsidian_titanium: {
    id: 'obsidian_titanium',
    nameEn: 'Obsidian Titanium',
    nameRu: 'Обсидиан и титан',
    descriptionEn: 'Brushed dark titanium frame with charcoal PBT caps and amber precision highlights.',
    descriptionRu: 'Матовый тёмный титан, графитовые клавиши и янтарные акценты.',
    chassisHex: '#1e293b',
    keycapHex: '#0f172a',
    accentHex: '#f59e0b',
    legendHex: '#f8fafc',
    finishType: 'anodized',
  },
  glacier_frost: {
    id: 'glacier_frost',
    nameEn: 'Glacier Frost',
    nameRu: 'Ледяной иней',
    descriptionEn: 'Cool ice-blue frosted polycarbonate body with crisp slate legends.',
    descriptionRu: 'Морозный полупрозрачный корпус с контрастной графитовой гравировкой.',
    chassisHex: '#cbd5e1',
    keycapHex: '#eff6ff',
    accentHex: '#0ea5e9',
    legendHex: '#1e293b',
    finishType: 'glass',
  },
  warm_sand: {
    id: 'warm_sand',
    nameEn: 'Studio Sand',
    nameRu: 'Тёплый песок',
    descriptionEn: 'Architectural stone-matte finish designed for low-glare daylight typing.',
    descriptionRu: 'Матовая каменная фактура для комфортной работы при дневном свете.',
    chassisHex: '#d6d3d1',
    keycapHex: '#f5f5f4',
    accentHex: '#0f766e',
    legendHex: '#1c1917',
    finishType: 'matte',
  },
  midnight_slate: {
    id: 'midnight_slate',
    nameEn: 'Midnight Slate',
    nameRu: 'Ночной сланец',
    descriptionEn: 'Deep slate aluminum unibody tuned for late-night writing contrast.',
    descriptionRu: 'Глубокий сланцевый алюминий с высокой читаемостью символов в темноте.',
    chassisHex: '#0f172a',
    keycapHex: '#1e293b',
    accentHex: '#38bdf8',
    legendHex: '#e2e8f0',
    finishType: 'anodized',
  },
};

export const EN_ALPHA_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'BACKSPACE'],
];

export const RU_ALPHA_ROWS: string[][] = [
  ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х'],
  ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  ['SHIFT', 'я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', 'BACKSPACE'],
];

// Таджикская кириллическая раскладка с буквами ғ, ӣ, қ, ў, ҳ, ҷ
export const TG_ALPHA_ROWS: string[][] = [
  ['ғ', 'ӣ', 'қ', 'ў', 'ҳ', 'ҷ'],
  ['й', 'у', 'к', 'е', 'н', 'г', 'ш', 'з', 'х', 'ъ'],
  ['ф', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  ['SHIFT', 'я', 'ч', 'с', 'м', 'и', 'т', 'б', 'ю', 'BACKSPACE'],
];

export const NUMBER_ROW: string[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const SYMBOL_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
  ['SHIFT', '*', '"', "'", ':', ';', '!', '?', 'BACKSPACE'],
];

export const EMOJI_CATALOG: { categoryEn: string; categoryRu: string; items: string[] }[] = [
  {
    categoryEn: 'Frequent',
    categoryRu: 'Частые',
    items: ['👍', '😊', '🙏', '🔥', '✨', '✅', '🚀', '💡', '👏', '❤️', '🤝', '📌'],
  },
  {
    categoryEn: 'Work & Writing',
    categoryRu: 'Работа и письмо',
    items: ['📝', '📄', '📊', '📅', '💬', '🔍', '⚙️', '🔒', '📎', '✉️', '🎯', '⏱️'],
  },
  {
    categoryEn: 'Reactions',
    categoryRu: 'Реакции',
    items: ['😄', '🤔', '😅', '🙌', '👌', '🎉', '💯', '⚡', '🌟', '🫡', '😎', '🥳'],
  },
];

export interface CisLanguageArchitecture {
  code: string;
  nameEn: string;
  nameRu: string;
  script: string;
  status: 'implemented' | 'architecture_ready';
  noteEn: string;
  noteRu: string;
}

export const INPUT_LANGUAGE_CATALOG: CisLanguageArchitecture[] = [
  {
    code: 'en',
    nameEn: 'English (QWERTY)',
    nameRu: 'Английский (QWERTY)',
    script: 'Latin',
    status: 'implemented',
    noteEn: 'Full QWERTY layout, frequency dictionary, bigrams, and spell correction active.',
    noteRu: 'Полная раскладка QWERTY, частотный словарь, биграммы и проверка опечаток.',
  },
  {
    code: 'ru',
    nameEn: 'Russian (ЙЦУКЕН)',
    nameRu: 'Русский (ЙЦУКЕН)',
    script: 'Cyrillic',
    status: 'implemented',
    noteEn: 'Full ЙЦУКЕН layout, frequency dictionary, bigrams, and spell correction active.',
    noteRu: 'Полная раскладка ЙЦУКЕН, частотный словарь, биграммы и проверка опечаток.',
  },
  {
    code: 'tg',
    nameEn: 'Tajik (Тоҷикӣ)',
    nameRu: 'Таджикский (Тоҷикӣ)',
    script: 'Cyrillic + ғ, ӣ, қ, ў, ҳ, ҷ',
    status: 'implemented',
    noteEn: 'Full Tajik layout (ғ, ӣ, қ, ў, ҳ, ҷ), offline dictionary, bigrams, and spell correction active.',
    noteRu: 'Полная таджикская раскладка (ғ, ӣ, қ, ў, ҳ, ҷ), локальный словарь, биграммы и автокоррекция активны.',
  },
  {
    code: 'uz',
    nameEn: 'Uzbek (Oʻzbekcha)',
    nameRu: 'Узбекский (Oʻzbekcha)',
    script: 'Latin + oʻ, gʻ, sh, ch',
    status: 'architecture_ready',
    noteEn: 'Layout extension hooks prepared; offline dictionary not yet bundled.',
    noteRu: 'Архитектура раскладки подготовлена; локальный словарь ещё не включён.',
  },
  {
    code: 'kk',
    nameEn: 'Kazakh (Қазақша)',
    nameRu: 'Казахский (Қазақша)',
    script: 'Cyrillic + ә, ғ, қ, ң, ө, ұ, ү, һ, і',
    status: 'architecture_ready',
    noteEn: 'Layout extension hooks prepared; offline dictionary not yet bundled.',
    noteRu: 'Архитектура раскладки подготовлена; локальный словарь ещё не включён.',
  },
  {
    code: 'ky',
    nameEn: 'Kyrgyz (Кыргызча)',
    nameRu: 'Кыргызский (Кыргызча)',
    script: 'Cyrillic + ң, ө, ү',
    status: 'architecture_ready',
    noteEn: 'Layout extension hooks prepared; offline dictionary not yet bundled.',
    noteRu: 'Архитектура раскладки подготовлена; локальный словарь ещё не включён.',
  },
];

export function getAlphaRowsForLanguage(lang: InputLanguage): string[][] {
  if (lang === 'ru') return RU_ALPHA_ROWS;
  if (lang === 'tg') return TG_ALPHA_ROWS;
  return EN_ALPHA_ROWS;
}
