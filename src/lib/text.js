const FILLER_WORDS = [
  'aslida',
  'shunchaki',
  'qandaydir',
  'yakunda',
  'umuman',
  'xullas',
  'demak',
  'balki',
  'albatta',
];

const BANNED_WORDS = ['juda', 'ancha', 'faqat'];

export function splitWords(text) {
  return text.match(/[\p{L}\p{N}'\u2019-]+/gu) ?? [];
}

export function countSentences(text) {
  const parts = text
    .split(/(?<=[.!?…])\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length;
}

export function countParagraphs(text) {
  return text
    .split(/\n\s*\n|\n/)
    .map((item) => item.trim())
    .filter(Boolean).length;
}

export function getTopWords(text, limit = 8) {
  const counts = new Map();
  splitWords(text.toLowerCase()).forEach((word) => {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  });
  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

export function getStats(text) {
  const trimmed = text.trim();
  const words = splitWords(trimmed);
  const sentences = countSentences(trimmed);
  const paragraphs = countParagraphs(trimmed);
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;
  const avgWord = words.length ? charsNoSpace / words.length : 0;
  const readingMinutes = words.length / 200;
  const speakingMinutes = words.length / 130;

  return {
    words: words.length,
    uniqueWords: new Set(words.map((word) => word.toLowerCase())).size,
    chars,
    charsNoSpace,
    sentences,
    paragraphs,
    avgWord: Number(avgWord.toFixed(1)),
    readingMinutes,
    speakingMinutes,
  };
}

export function findIssues(text) {
  const issues = [];
  if (!text.trim()) return issues;

  const doubleSpaces = (text.match(/ {2,}/g) ?? []).length;
  if (doubleSpaces > 0) {
    issues.push({
      id: 'spaces',
      level: 'warn',
      titleKey: 'issues.spaces.title',
      detailKey: 'issues.spaces.detail',
      params: { count: doubleSpaces },
      fix: 'spaces',
    });
  }

  const spaceBeforePunct = (text.match(/\s+[,.!?;:]/g) ?? []).length;
  if (spaceBeforePunct > 0) {
    issues.push({
      id: 'punct',
      level: 'warn',
      titleKey: 'issues.punct.title',
      detailKey: 'issues.punct.detail',
      params: { count: spaceBeforePunct },
      fix: 'punct',
    });
  }

  const repeated = text.match(/\b([\p{L}]+)\s+\1\b/giu) ?? [];
  if (repeated.length > 0) {
    issues.push({
      id: 'repeat',
      level: 'error',
      titleKey: 'issues.repeat.title',
      detailKey: 'issues.repeat.detail',
      params: { words: [...new Set(repeated.map((item) => item.toLowerCase()))].join(', ') },
      fix: 'repeat',
    });
  }

  const lower = text.toLowerCase();
  const filler = FILLER_WORDS.filter((word) => lower.includes(word));
  if (filler.length > 0) {
    issues.push({
      id: 'filler',
      level: 'info',
      titleKey: 'issues.filler.title',
      detailKey: 'issues.filler.detail',
      params: { words: filler.join(', ') },
    });
  }

  const banned = BANNED_WORDS.filter((word) => lower.includes(word));
  if (banned.length > 0) {
    issues.push({
      id: 'banned',
      level: 'info',
      titleKey: 'issues.banned.title',
      detailKey: 'issues.banned.detail',
      params: { words: banned.join(', ') },
    });
  }

  const longSentences = text
    .split(/(?<=[.!?…])\s+/)
    .filter((sentence) => splitWords(sentence).length > 25).length;
  if (longSentences > 0) {
    issues.push({
      id: 'long',
      level: 'warn',
      titleKey: 'issues.long.title',
      detailKey: 'issues.long.detail',
      params: { count: longSentences },
    });
  }

  const latin = (text.match(/[a-zA-Z]/g) ?? []).length;
  const cyrillic = (text.match(/[\u0400-\u04FF]/g) ?? []).length;
  if (latin > 0 && cyrillic > 0) {
    issues.push({
      id: 'alphabet',
      level: 'info',
      titleKey: 'issues.alphabet.title',
      detailKey: 'issues.alphabet.detail',
    });
  }

  return issues;
}

export function applyFix(text, fix) {
  switch (fix) {
    case 'spaces':
      return text.replace(/ {2,}/g, ' ');
    case 'punct':
      return text.replace(/\s+([,.!?;:])/g, '$1');
    case 'repeat':
      return text.replace(/\b([\p{L}]+)(\s+\1)\b/giu, '$1');
    default:
      return text;
  }
}

export const CASE_ACTIONS = [
  { id: 'upper', label: 'KATTA' },
  { id: 'lower', label: 'kichik' },
  { id: 'sentence', label: 'Gap uslubi' },
  { id: 'title', label: 'Sarlavha' },
  { id: 'trim', label: 'Tozalash' },
];

export function applyCase(text, action) {
  switch (action) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'sentence':
      return text
        .toLowerCase()
        .replace(/(^\s*\p{L}|[.!?…]\s+\p{L})/gu, (match) => match.toUpperCase());
    case 'title':
      return text.replace(/\p{L}[\p{L}\u2019']*/gu, (word) => {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      });
    case 'trim':
      return text
        .replace(/[ \t]+/g, ' ')
        .replace(/\s+([,.!?;:])/g, '$1')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    default:
      return text;
  }
}

export function formatMinutes(minutes, t) {
  if (!minutes) return t ? t('time.zero') : '0 daq';
  if (minutes < 1) return t ? t('time.lessMinute') : '1 daqiqadan kam';
  return t ? t('time.minutes', { count: Math.round(minutes) }) : `${Math.round(minutes)} daq`;
}
