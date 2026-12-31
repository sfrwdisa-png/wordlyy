import type {
  DictionaryEntry,
  InputLanguage,
  KeyboardSettings,
  SavedPhrase,
  SuggestionItem,
} from './types';

// Автономный движок подсказок WORDLY (работает полностью без интернета и AI API).
// Поддерживает частотные словари EN/RU/TG, биграммы контекста, расстояние Левенштейна,
// личный словарь, быстрые фразы и базовое определение языка.

const EN_FREQUENCY_WORDS: [string, number][] = [
  ['the', 1000], ['be', 920], ['to', 900], ['of', 880], ['and', 870],
  ['a', 850], ['in', 830], ['that', 810], ['have', 790], ['i', 780],
  ['it', 760], ['for', 750], ['not', 740], ['on', 730], ['with', 720],
  ['he', 700], ['as', 690], ['you', 685], ['do', 680], ['at', 670],
  ['this', 660], ['but', 650], ['his', 640], ['by', 630], ['from', 620],
  ['they', 610], ['we', 605], ['say', 595], ['her', 590], ['she', 585],
  ['or', 580], ['an', 575], ['will', 570], ['my', 565], ['one', 560],
  ['all', 555], ['would', 550], ['there', 545], ['their', 540], ['what', 535],
  ['so', 530], ['up', 525], ['out', 520], ['if', 515], ['about', 510],
  ['who', 505], ['get', 500], ['which', 495], ['go', 490], ['me', 485],
  ['when', 480], ['make', 475], ['can', 470], ['like', 465], ['time', 460],
  ['no', 455], ['just', 450], ['him', 445], ['know', 440], ['take', 435],
  ['people', 430], ['into', 425], ['year', 420], ['your', 415], ['good', 410],
  ['some', 405], ['could', 400], ['them', 395], ['see', 390], ['other', 385],
  ['than', 380], ['then', 375], ['now', 370], ['look', 365], ['only', 360],
  ['come', 355], ['its', 350], ['over', 345], ['think', 340], ['also', 335],
  ['back', 330], ['after', 325], ['use', 320], ['two', 315], ['how', 310],
  ['our', 305], ['work', 300], ['first', 295], ['well', 290], ['way', 285],
  ['even', 280], ['new', 275], ['want', 270], ['because', 265], ['any', 260],
  ['these', 255], ['give', 250], ['day', 245], ['most', 240], ['us', 235],
  ['hello', 420], ['thanks', 410], ['thank', 405], ['please', 395], ['sorry', 360],
  ['meeting', 340], ['project', 350], ['keyboard', 380], ['message', 365], ['today', 355],
  ['tomorrow', 340], ['morning', 330], ['evening', 315], ['quick', 300], ['update', 325],
  ['review', 310], ['schedule', 295], ['confirm', 290], ['privacy', 335], ['secure', 325],
  ['offline', 340], ['writing', 350], ['assistant', 335], ['draft', 285], ['reply', 305],
  ['document', 295], ['send', 345], ['later', 315], ['great', 360], ['sounds', 320],
  ['working', 315], ['ready', 330], ['almost', 275], ['finished', 270], ['question', 300],
  ['answer', 280], ['details', 290], ['notes', 275], ['version', 285], ['mobile', 265],
  ['android', 290], ['language', 280], ['dictionary', 270], ['translate', 260], ['clean', 255],
];

const RU_FREQUENCY_WORDS: [string, number][] = [
  ['и', 1000], ['в', 960], ['не', 940], ['на', 920], ['я', 900],
  ['что', 880], ['с', 860], ['по', 840], ['это', 820], ['как', 800],
  ['а', 780], ['к', 760], ['но', 750], ['он', 740], ['у', 730],
  ['все', 720], ['то', 710], ['за', 700], ['мы', 690], ['так', 680],
  ['для', 670], ['от', 660], ['ты', 650], ['вы', 645], ['же', 640],
  ['о', 630], ['из', 620], ['до', 610], ['или', 600], ['если', 590],
  ['привет', 560], ['спасибо', 550], ['пожалуйста', 520], ['хорошо', 510], ['давай', 490],
  ['можно', 485], ['нужно', 480], ['сегодня', 475], ['завтра', 470], ['сейчас', 465],
  ['время', 460], ['работа', 455], ['проект', 450], ['сообщение', 445], ['текст', 440],
  ['клавиатура', 430], ['письмо', 420], ['встреча', 410], ['вопрос', 405], ['ответ', 400],
  ['сделать', 395], ['написать', 390], ['отправить', 385], ['проверить', 380], ['посмотреть', 375],
  ['очень', 370], ['будет', 365], ['может', 360], ['только', 355], ['когда', 350],
  ['здесь', 345], ['потом', 340], ['уже', 335], ['ещё', 330], ['быстро', 325],
  ['удобно', 320], ['важно', 315], ['готов', 310], ['готово', 305], ['коллеги', 300],
  ['документ', 295], ['версия', 290], ['настройки', 285], ['словарь', 280], ['история', 275],
  ['приватность', 270], ['резервная', 265], ['копия', 260], ['офлайн', 295], ['перевод', 285],
  ['стиль', 275], ['грамотно', 265], ['добрый', 310], ['день', 330], ['вечер', 300],
  ['утро', 305], ['извините', 295], ['понимаю', 285], ['согласен', 280], ['отлично', 320],
  ['конечно', 315], ['напомнить', 260], ['задача', 290], ['список', 270], ['план', 285],
  ['данные', 280], ['защита', 275], ['язык', 290], ['экран', 265], ['система', 270],
];

const EN_BIGRAMS: Record<string, string[]> = {
  thank: ['you', 'you!', 'everyone'],
  thanks: ['for', 'a', 'again'],
  see: ['you', 'the', 'what'],
  good: ['morning', 'evening', 'idea', 'work'],
  how: ['are', 'to', 'much', 'about'],
  are: ['you', 'we', 'there'],
  i: ['am', 'will', 'think', 'have', 'need'],
  we: ['can', 'will', 'need', 'have'],
  please: ['let', 'check', 'confirm', 'send'],
  let: ['me', 'us', 'know'],
  sounds: ['good', 'great', 'like'],
  on: ['the', 'time', 'my'],
  in: ['the', 'a', 'progress'],
  for: ['the', 'your', 'this'],
  to: ['the', 'be', 'do', 'send'],
  looking: ['forward', 'at', 'for'],
};

const RU_BIGRAMS: Record<string, string[]> = {
  привет: ['как', 'коллеги', 'всем'],
  добрый: ['день', 'вечер', 'утро'],
  доброе: ['утро'],
  спасибо: ['за', 'большое', 'вам'],
  как: ['дела', 'раз', 'можно', 'будет'],
  можно: ['ли', 'посмотреть', 'сделать'],
  нужно: ['проверить', 'отправить', 'сделать'],
  сегодня: ['вечером', 'днём', 'будет'],
  завтра: ['утром', 'днём', 'созвонимся'],
  давай: ['проверим', 'сделаем', 'обсудим'],
  всё: ['готово', 'хорошо', 'отлично'],
  не: ['могу', 'знаю', 'уверен', 'нужно'],
  на: ['связи', 'работе', 'экране'],
  по: ['поводу', 'плану', 'умолчанию'],
};

const TG_FREQUENCY_WORDS: [string, number][] = [
  ['салом', 1000], ['ва', 960], ['ба', 940], ['дар', 920], ['аз', 900],
  ['бо', 880], ['ин', 860], ['ки', 840], ['барои', 820], ['ман', 800],
  ['ту', 780], ['шумо', 760], ['мо', 740], ['онҳо', 720], ['ҳаст', 700],
  ['нест', 680], ['хуб', 660], ['хеле', 640], ['раҳмат', 620], ['ташаккур', 610],
  ['лутфан', 595], ['субҳ', 580], ['рӯз', 570], ['шаб', 555], ['бахайр', 545],
  ['имрӯз', 535], ['фардо', 525], ['дина', 510], ['ҳозир', 500], ['баъд', 490],
  ['дӯст', 485], ['бародар', 480], ['хоҳар', 470], ['оила', 460], ['кор', 455],
  ['лоиҳа', 445], ['паём', 440], ['матн', 435], ['клавиатура', 430], ['забон', 425],
  ['тоҷикӣ', 420], ['душанбе', 415], ['ватан', 405], ['китоб', 395], ['мактаб', 390],
  ['донишгоҳ', 385], ['вақт', 380], ['соат', 375], ['нақша', 370], ['савол', 365],
  ['ҷавоб', 360], ['фикр', 355], ['мешавад', 350], ['метавонам', 345], ['бояд', 340],
  ['хондан', 330], ['навиштан', 325], ['фиристодан', 320], ['санҷидан', 315], ['фаҳмидам', 310],
  ['омода', 305], ['зебо', 300], ['осон', 295], ['муҳим', 290], ['луғат', 285],
  ['танзимот', 280], ['амният', 275], ['махфият', 270], ['тарҷума', 265], ['чӣ', 260],
  ['хел', 255], ['куҷо', 250], ['кай', 245], ['чаро', 240], ['ҳама', 235],
];

const TG_BIGRAMS: Record<string, string[]> = {
  салом: ['дӯст', 'бародар', 'ҳама', 'шумо'],
  субҳ: ['бахайр', 'хуб', 'бошад'],
  шаб: ['бахайр', 'хуш'],
  ассалому: ['алайкум'],
  корҳо: ['чӣ', 'хуб', 'омода'],
  чӣ: ['хел', 'гап', 'хабар'],
  раҳмат: ['барои', 'дӯст', 'шумо'],
  ташаккур: ['барои', 'бисёр'],
  имрӯз: ['кор', 'нақша', 'вақт'],
  фардо: ['субҳ', 'вохӯрӣ', 'омода'],
  ман: ['мехоҳам', 'метавонам', 'омода', 'фиристодам'],
  шумо: ['чӣ', 'метавонед', 'омода'],
  хуб: ['аст', 'мешавад', 'раҳмат'],
};

/**
 * Вычисляет расстояние Левенштейна для локальной коррекции опечаток.
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

/**
 * Базовое локальное определение языка по преобладанию кириллицы/латиницы.
 */
export function detectLanguageOffline(
  text: string,
  fallback: InputLanguage
): InputLanguage {
  const tajikSpecific = text.match(/[ғӣқўҳҷҒӢҚЎҲҶ]/g)?.length ?? 0;
  if (tajikSpecific > 0) return 'tg';

  const cyrillicMatches = text.match(/[а-яёА-ЯЁ]/g)?.length ?? 0;
  const latinMatches = text.match(/[a-zA-Z]/g)?.length ?? 0;
  if (cyrillicMatches === 0 && latinMatches === 0) return fallback;
  if (cyrillicMatches >= latinMatches) {
    return fallback === 'tg' ? 'tg' : 'ru';
  }
  return 'en';
}

/**
 * Проверка на чувствительные данные (пароли, карты, CVV, PIN),
 * чтобы они никогда не попадали в историю и AI-провайдеры.
 */
export function containsSensitiveData(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Номер банковской карты (13-19 цифр с пробелами или дефисами)
  if (/(?:\d[ -]*?){13,19}/.test(trimmed)) return true;
  // Явные ключевые слова секретов
  if (
    /\b(password|passwd|cvv|cvc|pin\s*code|secret\s*key|api[_-]?key|bearer\s+[a-z0-9._-]+|пароль|пин[- ]?код|код\s*карты)\b/i.test(
      trimmed
    )
  ) {
    return true;
  }
  return false;
}

export interface PredictionContext {
  textBeforeCursor: string;
  inputLanguage: InputLanguage;
  dictionary: DictionaryEntry[];
  phrases: SavedPhrase[];
  settings: Pick<
    KeyboardSettings,
    'offlineSuggestions' | 'nextWordPrediction' | 'spellCorrection'
  >;
}

/**
 * Генерирует до 5 офлайн-подсказок на основе текущего слова, предыдущего слова,
 * личного словаря, частотного словаря и быстрых фраз.
 */
export function getOfflineSuggestions(ctx: PredictionContext): SuggestionItem[] {
  if (!ctx.settings.offlineSuggestions) return [];

  const text = ctx.textBeforeCursor;
  const endsWithSpace = /\s$/.test(text);
  const tokens = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const detectedLang = detectLanguageOffline(text, ctx.inputLanguage);
  const baseLexicon =
    detectedLang === 'tg'
      ? TG_FREQUENCY_WORDS
      : detectedLang === 'ru'
      ? RU_FREQUENCY_WORDS
      : EN_FREQUENCY_WORDS;
  const bigrams =
    detectedLang === 'tg'
      ? TG_BIGRAMS
      : detectedLang === 'ru'
      ? RU_BIGRAMS
      : EN_BIGRAMS;

  const personalForLang = ctx.dictionary.filter(
    (entry) => entry.language === detectedLang || entry.language === ctx.inputLanguage
  );

  const results = new Map<string, SuggestionItem>();

  const pushCandidate = (item: SuggestionItem) => {
    const key = item.word.toLowerCase();
    const existing = results.get(key);
    if (!existing || item.score > existing.score) {
      results.set(key, item);
    }
  };

  // Режим предсказания следующего слова (курсор после пробела или пустое поле)
  if (endsWithSpace || tokens.length === 0) {
    if (!ctx.settings.nextWordPrediction) return [];

    const prevWord = tokens[tokens.length - 1]?.toLowerCase().replace(/[.,!?;:]+$/, '') ?? '';
    const bigramMatches = prevWord ? bigrams[prevWord] ?? [] : [];

    bigramMatches.forEach((word, idx) => {
      pushCandidate({
        word,
        kind: 'next_word',
        score: 2000 - idx * 50,
      });
    });

    // Подмешиваем популярные фразы и слова личного словаря
    for (const entry of personalForLang) {
      pushCandidate({
        word: entry.word,
        kind: 'dictionary',
        score: 600 + entry.frequency * 15,
      });
    }

    if (results.size < 5) {
      const defaults =
        detectedLang === 'tg'
          ? ['Салом', 'Ташаккур', 'Хуб', 'Имрӯз', 'Лутфан']
          : detectedLang === 'ru'
          ? ['Привет', 'Спасибо', 'Хорошо', 'Можно', 'Сегодня']
          : ['Hello', 'Thanks', 'Please', 'Sure', 'Today'];
      defaults.forEach((word, idx) => {
        pushCandidate({ word, kind: 'next_word', score: 300 - idx * 10 });
      });
    }

    return Array.from(results.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  // Режим завершения и коррекции текущего слова
  const currentRaw = tokens[tokens.length - 1];
  const currentLower = currentRaw.toLowerCase();
  const startsUpper = /^[A-ZА-ЯЁҒӢҚЎҲҶ]/.test(currentRaw);

  const formatCase = (w: string) =>
    startsUpper ? w.charAt(0).toUpperCase() + w.slice(1) : w;

  // 1. Быстрые фразы по шорткату
  for (const phrase of ctx.phrases) {
    if (phrase.shortcut.toLowerCase().startsWith(currentLower)) {
      pushCandidate({
        word: phrase.text,
        kind: 'phrase',
        score: 2500 + phrase.usageCount * 10,
      });
    }
  }

  // 2. Личный словарь (приоритет выше базового)
  for (const entry of personalForLang) {
    const wLower = entry.word.toLowerCase();
    if (wLower.startsWith(currentLower)) {
      pushCandidate({
        word: formatCase(entry.word),
        kind: 'dictionary',
        score: 1800 + entry.frequency * 25,
      });
    }
  }

  // 3. Префиксное совпадение в частотном словаре
  for (const [word, freq] of baseLexicon) {
    if (word.startsWith(currentLower)) {
      pushCandidate({
        word: formatCase(word),
        kind: 'completion',
        score: 1000 + freq,
      });
    }
  }

  // 4. Исправление опечаток (расстояние Левенштейна <= 2 для слов >= 3 символов)
  if (ctx.settings.spellCorrection && currentLower.length >= 3) {
    const maxDist = currentLower.length >= 6 ? 2 : 1;
    for (const [word, freq] of baseLexicon) {
      if (Math.abs(word.length - currentLower.length) > maxDist) continue;
      if (word.startsWith(currentLower)) continue;
      const dist = levenshteinDistance(currentLower, word);
      if (dist <= maxDist) {
        pushCandidate({
          word: formatCase(word),
          kind: 'correction',
          score: 800 - dist * 220 + freq * 0.2,
        });
      }
    }
    for (const entry of personalForLang) {
      const wLower = entry.word.toLowerCase();
      if (Math.abs(wLower.length - currentLower.length) > maxDist) continue;
      const dist = levenshteinDistance(currentLower, wLower);
      if (dist > 0 && dist <= maxDist) {
        pushCandidate({
          word: formatCase(entry.word),
          kind: 'correction',
          score: 950 - dist * 200 + entry.frequency * 10,
        });
      }
    }
  }

  return Array.from(results.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
