import { describe, expect, it } from 'vitest';
import { DEFAULT_STORE_DATA, parseStoredData } from './useMinistryStore';

describe('parseStoredData', () => {
  it('returns default data on null or invalid JSON', () => {
    expect(parseStoredData(null)).toEqual(DEFAULT_STORE_DATA);
    expect(parseStoredData('{invalid')).toEqual(DEFAULT_STORE_DATA);
  });

  it('safely restores valid custom scriptures, search prompts, and preferences', () => {
    const payload = JSON.stringify({
      version: 1,
      favorites: ['death-rev-21-3-4'],
      customScriptures: [
        {
          id: 'custom-1',
          topicId: 'family',
          bookNumber: 20,
          bookName: '箴言',
          chapter: 15,
          verseStart: 1,
          text: '溫和的回答平息暴怒。',
          comfortSummary: '溫和溝通',
          conversationLead: '請看這節經文：',
          isCustom: true,
        },
      ],
      customSearchPrompts: [
        {
          id: 'custom-p1',
          title: '社區服務台',
          audience: '服務人員',
          message: '請問這附近有聽障居民嗎？',
          followUpHint: '自訂',
          iconName: 'MessageSquare',
          isCustom: true,
        },
      ],
      editedDefaultPrompts: { 'search-building': '您好，請問這棟樓有聾人嗎？' },
      greetingMessage: '您好，歡迎點選您關心的話題：',
      preferences: {
        theme: 'dark',
        fontScale: 2,
      },
    });

    const parsed = parseStoredData(payload);
    expect(parsed.favorites).toEqual(['death-rev-21-3-4']);
    expect(parsed.customScriptures).toHaveLength(1);
    expect(parsed.customSearchPrompts).toHaveLength(1);
    expect(parsed.editedDefaultPrompts['search-building']).toBe(
      '您好，請問這棟樓有聾人嗎？',
    );
    expect(parsed.preferences).toEqual({ theme: 'dark', fontScale: 2 });
  });

  it('sanitizes out-of-range theme and fontScale values and defaults theme to light', () => {
    expect(DEFAULT_STORE_DATA.preferences.theme).toBe('light');
    const parsed = parseStoredData(
      JSON.stringify({
        preferences: { theme: 'neon', fontScale: 99 },
      }),
    );
    expect(parsed.preferences).toEqual({ theme: 'light', fontScale: 1 });
  });

  it('defends against prototype pollution and invalid custom scripture fields', () => {
    const malicious = JSON.stringify({
      editedDefaultPrompts: {
        __proto__: 'polluted',
        constructor: 'bad',
        'search-building': '正常更新',
      },
      customScriptures: [
        {
          id: 'bad-book',
          topicId: 'family',
          bookNumber: 999,
          bookName: '假書卷',
          chapter: 1,
          verseStart: 1,
          text: '應被過濾',
        },
        {
          id: 'bad-topic',
          topicId: 'nonexistent',
          bookNumber: 20,
          bookName: '箴言',
          chapter: 1,
          verseStart: 1,
          text: '應被過濾',
        },
        {
          id: 'clamped-ok',
          topicId: 'health',
          bookNumber: 20,
          bookName: '箴言',
          chapter: 999,
          verseStart: 0,
          text: '喜樂的心是治病的良藥。',
        },
      ],
    });

    const parsed = parseStoredData(malicious);
    expect(Object.prototype.hasOwnProperty.call(parsed.editedDefaultPrompts, '__proto__')).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(parsed.editedDefaultPrompts, 'constructor')).toBe(
      false,
    );
    expect(parsed.editedDefaultPrompts['search-building']).toBe('正常更新');
    expect(parsed.customScriptures).toHaveLength(1);
    expect(parsed.customScriptures[0].chapter).toBe(31); // Clamped to Proverbs max chapters
    expect(parsed.customScriptures[0].verseStart).toBe(1);
  });
});
