import { describe, expect, it } from 'vitest';
import { BIBLE_BOOKS, BIBLE_BOOK_BY_NUMBER } from '../data/bibleBooks';
import { DEFAULT_SCRIPTURES } from '../data/defaultScriptures';
import { TOPIC_BY_ID, TOPICS } from '../data/topics';
import {
  buildCmnHantUrl,
  buildJwVerseAnchor,
  buildTssUrl,
  formatDisplayText,
  formatReference,
  JW_TSS_BIBLE_INDEX,
} from './jwLinks';

describe('BIBLE_BOOKS catalog', () => {
  it('contains all 66 canonical books with 62 TSS-verified books', () => {
    expect(BIBLE_BOOKS).toHaveLength(66);
    const tssCount = BIBLE_BOOKS.filter((b) => b.hasTss).length;
    expect(tssCount).toBe(62);
    const missing = BIBLE_BOOKS.filter((b) => !b.hasTss).map((b) => b.name);
    expect(missing).toEqual(['以斯帖記', '耶利米哀歌', '阿摩司書', '俄巴底亞書']);
  });
});

describe('JW.org dual-link builders', () => {
  it('builds single-verse anchor and exact dual URLs', () => {
    const ref = {
      bookNumber: 20,
      bookName: '箴言',
      chapter: 17,
      verseStart: 17,
    };
    expect(buildJwVerseAnchor(20, 17, 17)).toBe('#v20017017');
    expect(buildCmnHantUrl(ref)).toBe(
      `https://www.jw.org/cmn-hant/多媒體圖書館/聖經/精讀本聖經/聖經卷目/${encodeURIComponent('箴言')}/17/#v20017017`,
    );
    const tss = buildTssUrl(ref);
    expect(tss.hasTssBook).toBe(true);
    expect(tss.url).toBe(
      `https://www.jw.org/tss/多媒體圖書館/聖經/nwt/聖經卷目/${encodeURIComponent('箴言')}/17/#v20017017`,
    );
  });

  it('builds verse-range anchor and formats consecutive vs ranged references', () => {
    const twoVerses = {
      bookNumber: 66,
      bookName: '啟示錄',
      chapter: 21,
      verseStart: 3,
      verseEnd: 4,
    };
    expect(buildJwVerseAnchor(66, 21, 3, 4)).toBe('#v66021003-v66021004');
    expect(formatReference(twoVerses)).toBe('啟示錄 21:3, 4');

    const multiVerses = {
      bookNumber: 51,
      bookName: '歌羅西書',
      chapter: 3,
      verseStart: 12,
      verseEnd: 14,
    };
    expect(formatReference(multiVerses)).toBe('歌羅西書 3:12-14');
  });

  it('falls back safely to TSS Bible index for the 4 books without TSS video', () => {
    const esther = {
      bookNumber: 17,
      bookName: '以斯帖記',
      chapter: 4,
      verseStart: 14,
    };
    const tss = buildTssUrl(esther);
    expect(tss.hasTssBook).toBe(false);
    expect(tss.url).toBe(JW_TSS_BIBLE_INDEX);
  });

  it('cleans unmatched continuation quotes without altering balanced quotes', () => {
    expect(formatDisplayText('「那些君王在位的日子。')).toBe('那些君王在位的日子。');
    expect(formatDisplayText('你不要怕。』')).toBe('你不要怕。');
    expect(formatDisplayText('上帝說過：「我決不撇下你。」')).toBe(
      '上帝說過：「我決不撇下你。」',
    );
  });
});

describe('DEFAULT_SCRIPTURES integrity', () => {
  it('covers all 8 topics with 32 verified scriptures, all available in both cmn-hant and tss', () => {
    expect(TOPICS).toHaveLength(8);
    expect(DEFAULT_SCRIPTURES).toHaveLength(32);

    const seenIds = new Set<string>();
    for (const s of DEFAULT_SCRIPTURES) {
      expect(seenIds.has(s.id)).toBe(false);
      seenIds.add(s.id);
      expect(TOPIC_BY_ID.has(s.topicId)).toBe(true);
      expect(s.text.trim().length).toBeGreaterThan(8);
      expect(s.comfortSummary.trim().length).toBeGreaterThan(4);

      const book = BIBLE_BOOK_BY_NUMBER.get(s.bookNumber);
      expect(book).toBeDefined();
      expect(book?.name).toBe(s.bookName);
      expect(book?.hasTss).toBe(true);

      const tss = buildTssUrl(s);
      expect(tss.hasTssBook).toBe(true);
      expect(tss.url).toContain('https://www.jw.org/tss/');
      expect(buildCmnHantUrl(s)).toContain('https://www.jw.org/cmn-hant/');
    }
  });
});
