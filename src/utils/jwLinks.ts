import { BIBLE_BOOK_BY_NUMBER } from '../data/bibleBooks';
import type { ScriptureRef } from '../types/ministry';

export const JW_CMN_HANT_BIBLE_INDEX =
  'https://www.jw.org/cmn-hant/多媒體圖書館/聖經/精讀本聖經/聖經卷目/';

export const JW_TSS_BIBLE_INDEX =
  'https://www.jw.org/tss/多媒體圖書館/聖經/nwt/聖經卷目/';

export const JW_TSS_HOME = 'https://www.jw.org/tss/';

function pad(value: number, width: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(width, '0');
}

export function buildJwVerseAnchor(
  bookNumber: number,
  chapter: number,
  verseStart: number,
  verseEnd?: number,
): string {
  const startId = `v${pad(bookNumber, 2)}${pad(chapter, 3)}${pad(verseStart, 3)}`;
  if (verseEnd && verseEnd > verseStart) {
    const endId = `v${pad(bookNumber, 2)}${pad(chapter, 3)}${pad(verseEnd, 3)}`;
    return `#${startId}-${endId}`;
  }
  return `#${startId}`;
}

export function buildCmnHantUrl(ref: ScriptureRef): string {
  const book = BIBLE_BOOK_BY_NUMBER.get(ref.bookNumber);
  const bookName = book?.name ?? ref.bookName;
  const anchor = buildJwVerseAnchor(
    ref.bookNumber,
    ref.chapter,
    ref.verseStart,
    ref.verseEnd,
  );
  return `${JW_CMN_HANT_BIBLE_INDEX}${encodeURIComponent(bookName)}/${ref.chapter}/${anchor}`;
}

export interface TssLinkResult {
  url: string;
  hasTssBook: boolean;
}

export function buildTssUrl(ref: ScriptureRef): TssLinkResult {
  const book = BIBLE_BOOK_BY_NUMBER.get(ref.bookNumber);
  if (book && !book.hasTss) {
    return {
      url: JW_TSS_BIBLE_INDEX,
      hasTssBook: false,
    };
  }
  const bookName = book?.name ?? ref.bookName;
  const anchor = buildJwVerseAnchor(
    ref.bookNumber,
    ref.chapter,
    ref.verseStart,
    ref.verseEnd,
  );
  return {
    url: `${JW_TSS_BIBLE_INDEX}${encodeURIComponent(bookName)}/${ref.chapter}/${anchor}`,
    hasTssBook: true,
  };
}

export function formatReference(ref: ScriptureRef): string {
  const bookName = BIBLE_BOOK_BY_NUMBER.get(ref.bookNumber)?.name ?? ref.bookName;
  if (!ref.verseEnd || ref.verseEnd <= ref.verseStart) {
    return `${bookName} ${ref.chapter}:${ref.verseStart}`;
  }
  if (ref.verseEnd === ref.verseStart + 1) {
    return `${bookName} ${ref.chapter}:${ref.verseStart}, ${ref.verseEnd}`;
  }
  return `${bookName} ${ref.chapter}:${ref.verseStart}-${ref.verseEnd}`;
}

/**
 * Cleans only unmatched leading/trailing Chinese continuation quotes that come from
 * multi-paragraph speeches in JW.org chapters, while preserving verbatim verse wording.
 */
export function formatDisplayText(raw: string): string {
  let out = raw.trim();
  const count = (ch: string) => [...out].filter((c) => c === ch).length;

  if (out.startsWith('「') && count('「') > count('」')) {
    out = out.slice(1);
  }
  if (out.endsWith('』') && count('』') > count('『')) {
    out = out.slice(0, -1);
  }
  if (count('『') > count('』')) {
    out = `${out}』`;
  }
  if (count('「') > count('」')) {
    out = `${out}」`;
  }
  return out;
}
