import { useCallback, useEffect, useState } from 'react';
import { BIBLE_BOOK_BY_NUMBER } from '../data/bibleBooks';
import { DEFAULT_GREETING_MESSAGE } from '../data/searchPrompts';
import { TOPIC_BY_ID } from '../data/topics';
import type {
  MinistryStoreData,
  Scripture,
  SearchPrompt,
  ThemeMode,
  TopicId,
} from '../types/ministry';

export const STORAGE_KEY = 'jw-deaf-ministry-store-v1';

const MAX_CUSTOM_SCRIPTURES = 200;
const MAX_CUSTOM_PROMPTS = 50;
const MAX_TEXT_LENGTH = 2000;
const MAX_SHORT_LENGTH = 200;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const DEFAULT_STORE_DATA: MinistryStoreData = {
  version: 1,
  favorites: ['death-rev-21-3-4', 'health-isa-35-5-6', 'anxiety-phil-4-6-7'],
  customScriptures: [],
  customSearchPrompts: [],
  editedDefaultPrompts: {},
  greetingMessage: DEFAULT_GREETING_MESSAGE,
  preferences: {
    theme: 'light',
    fontScale: 1,
  },
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeCustomScripture(raw: unknown): Scripture | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  const id = sanitizeText(s.id, 100);
  const text = sanitizeText(s.text, MAX_TEXT_LENGTH);
  const topicId = typeof s.topicId === 'string' && TOPIC_BY_ID.has(s.topicId as TopicId)
    ? (s.topicId as TopicId)
    : null;
  const bookNum = Number(s.bookNumber);
  const book = Number.isInteger(bookNum) ? BIBLE_BOOK_BY_NUMBER.get(bookNum) : undefined;

  if (!id || !text || !topicId || !book) return null;

  const rawChapter = Number(s.chapter);
  const chapter = Number.isFinite(rawChapter)
    ? Math.max(1, Math.min(book.chapters, Math.floor(rawChapter)))
    : 1;

  const rawStart = Number(s.verseStart);
  const verseStart = Number.isFinite(rawStart)
    ? Math.max(1, Math.min(176, Math.floor(rawStart)))
    : 1;

  const rawEnd = s.verseEnd !== undefined ? Number(s.verseEnd) : undefined;
  const verseEnd =
    rawEnd !== undefined && Number.isFinite(rawEnd) && Math.floor(rawEnd) > verseStart
      ? Math.min(176, Math.floor(rawEnd))
      : undefined;

  return {
    id,
    topicId,
    bookNumber: book.number,
    bookName: book.name,
    chapter,
    verseStart,
    ...(verseEnd ? { verseEnd } : {}),
    text,
    comfortSummary: sanitizeText(s.comfortSummary, MAX_SHORT_LENGTH) || '自訂鼓勵經文',
    conversationLead:
      sanitizeText(s.conversationLead, MAX_SHORT_LENGTH) ||
      '想跟您分享這段鼓勵人心的聖經經文：',
    isCustom: true,
  };
}

function sanitizeCustomPrompt(raw: unknown): SearchPrompt | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const id = sanitizeText(p.id, 100);
  const title = sanitizeText(p.title, 80);
  const message = sanitizeText(p.message, MAX_TEXT_LENGTH);
  if (!id || !title || !message) return null;

  return {
    id,
    title,
    audience: sanitizeText(p.audience, 80) || '現場對象',
    message,
    followUpHint: sanitizeText(p.followUpHint, 120) || '傳道員自訂問句',
    iconName: 'MessageSquare',
    isCustom: true,
  };
}

export function parseStoredData(raw: string | null): MinistryStoreData {
  if (!raw || raw.length > 500_000) return DEFAULT_STORE_DATA;
  try {
    const parsed = JSON.parse(raw) as Partial<MinistryStoreData>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_STORE_DATA;
    }

    const theme: ThemeMode =
      parsed.preferences?.theme === 'dark' ? 'dark' : 'light';
    const rawScale = parsed.preferences?.fontScale;
    const fontScale: 0 | 1 | 2 | 3 =
      rawScale === 0 || rawScale === 1 || rawScale === 2 || rawScale === 3
        ? rawScale
        : 1;

    const customScriptures = Array.isArray(parsed.customScriptures)
      ? parsed.customScriptures
          .slice(0, MAX_CUSTOM_SCRIPTURES)
          .map(sanitizeCustomScripture)
          .filter((item): item is Scripture => item !== null)
      : [];

    const customSearchPrompts = Array.isArray(parsed.customSearchPrompts)
      ? parsed.customSearchPrompts
          .slice(0, MAX_CUSTOM_PROMPTS)
          .map(sanitizeCustomPrompt)
          .filter((item): item is SearchPrompt => item !== null)
      : [];

    const editedDefaultPrompts: Record<string, string> = Object.create(null);
    if (
      parsed.editedDefaultPrompts &&
      typeof parsed.editedDefaultPrompts === 'object' &&
      !Array.isArray(parsed.editedDefaultPrompts)
    ) {
      for (const [k, v] of Object.entries(parsed.editedDefaultPrompts)) {
        if (FORBIDDEN_KEYS.has(k) || k.length > 80) continue;
        const cleanVal = sanitizeText(v, MAX_TEXT_LENGTH);
        if (cleanVal) {
          editedDefaultPrompts[k] = cleanVal;
        }
      }
    }

    const greeting = sanitizeText(parsed.greetingMessage, 400);

    return {
      version: 1,
      favorites: Array.isArray(parsed.favorites)
        ? Array.from(
            new Set(
              parsed.favorites
                .filter((id): id is string => typeof id === 'string' && id.length <= 100)
                .slice(0, 300),
            ),
          )
        : DEFAULT_STORE_DATA.favorites,
      customScriptures,
      customSearchPrompts,
      editedDefaultPrompts: { ...editedDefaultPrompts },
      greetingMessage: greeting || DEFAULT_GREETING_MESSAGE,
      preferences: {
        theme,
        fontScale,
      },
    };
  } catch {
    return DEFAULT_STORE_DATA;
  }
}

export function useMinistryStore() {
  const [data, setData] = useState<MinistryStoreData>(() => {
    if (typeof window === 'undefined') return DEFAULT_STORE_DATA;
    return parseStoredData(window.localStorage.getItem(STORAGE_KEY));
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [data]);

  useEffect(() => {
    document.documentElement.dataset.theme = data.preferences.theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        data.preferences.theme === 'dark' ? '#11161D' : '#2F5D8C',
      );
    }
  }, [data.preferences.theme]);

  const toggleFavorite = useCallback((scriptureId: string) => {
    setData((prev) => {
      const exists = prev.favorites.includes(scriptureId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== scriptureId)
          : [scriptureId, ...prev.favorites],
      };
    });
  }, []);

  const saveCustomScripture = useCallback((scripture: Scripture) => {
    const clean = sanitizeCustomScripture(scripture);
    if (!clean) return;
    setData((prev) => {
      const exists = prev.customScriptures.some((s) => s.id === clean.id);
      return {
        ...prev,
        customScriptures: exists
          ? prev.customScriptures.map((s) => (s.id === clean.id ? clean : s))
          : [clean, ...prev.customScriptures].slice(0, MAX_CUSTOM_SCRIPTURES),
      };
    });
  }, []);

  const deleteCustomScripture = useCallback((scriptureId: string) => {
    setData((prev) => ({
      ...prev,
      customScriptures: prev.customScriptures.filter((s) => s.id !== scriptureId),
      favorites: prev.favorites.filter((id) => id !== scriptureId),
    }));
  }, []);

  const saveSearchPrompt = useCallback((prompt: SearchPrompt) => {
    setData((prev) => {
      if (!prompt.isCustom) {
        if (FORBIDDEN_KEYS.has(prompt.id)) return prev;
        const cleanMessage = sanitizeText(prompt.message, MAX_TEXT_LENGTH);
        if (!cleanMessage) return prev;
        return {
          ...prev,
          editedDefaultPrompts: {
            ...prev.editedDefaultPrompts,
            [prompt.id]: cleanMessage,
          },
        };
      }
      const clean = sanitizeCustomPrompt(prompt);
      if (!clean) return prev;
      const exists = prev.customSearchPrompts.some((p) => p.id === clean.id);
      return {
        ...prev,
        customSearchPrompts: exists
          ? prev.customSearchPrompts.map((p) => (p.id === clean.id ? clean : p))
          : [...prev.customSearchPrompts, clean].slice(0, MAX_CUSTOM_PROMPTS),
      };
    });
  }, []);

  const resetDefaultPrompt = useCallback((promptId: string) => {
    setData((prev) => {
      const next = { ...prev.editedDefaultPrompts };
      delete next[promptId];
      return { ...prev, editedDefaultPrompts: next };
    });
  }, []);

  const deleteCustomSearchPrompt = useCallback((promptId: string) => {
    setData((prev) => ({
      ...prev,
      customSearchPrompts: prev.customSearchPrompts.filter(
        (p) => p.id !== promptId,
      ),
    }));
  }, []);

  const setGreetingMessage = useCallback((message: string) => {
    const clean = sanitizeText(message, 400);
    setData((prev) => ({
      ...prev,
      greetingMessage: clean || DEFAULT_GREETING_MESSAGE,
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, theme },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const setFontScale = useCallback((fontScale: 0 | 1 | 2 | 3) => {
    setData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, fontScale },
    }));
  }, []);

  const adjustFontScale = useCallback((delta: -1 | 1) => {
    setData((prev) => {
      const next = Math.max(0, Math.min(3, prev.preferences.fontScale + delta)) as
        | 0
        | 1
        | 2
        | 3;
      return {
        ...prev,
        preferences: { ...prev.preferences, fontScale: next },
      };
    });
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const importBackupJson = useCallback((jsonText: string): boolean => {
    if (!jsonText || jsonText.length > 500_000) return false;
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return false;
      }
      const next = parseStoredData(jsonText);
      setData(next);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllSettings = useCallback(() => {
    setData(DEFAULT_STORE_DATA);
  }, []);

  return {
    data,
    toggleFavorite,
    saveCustomScripture,
    deleteCustomScripture,
    saveSearchPrompt,
    resetDefaultPrompt,
    deleteCustomSearchPrompt,
    setGreetingMessage,
    setTheme,
    toggleTheme,
    setFontScale,
    adjustFontScale,
    exportBackupJson,
    importBackupJson,
    resetAllSettings,
  };
}
