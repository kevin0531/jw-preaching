export type TopicId =
  | 'family'
  | 'health'
  | 'money'
  | 'death'
  | 'politics'
  | 'friendship'
  | 'anxiety'
  | 'future';

export interface BibleBook {
  number: number; // 1..66 canonical order
  name: string; // Traditional Chinese JW.org book name
  shortName: string; // Standard Chinese abbreviation
  chapters: number;
  hasTss: boolean; // Verified against https://www.jw.org/tss/多媒體圖書館/聖經/nwt/聖經卷目/
  testament: 'hebrew' | 'greek';
}

export interface ScriptureRef {
  bookNumber: number;
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
}

export interface Scripture extends ScriptureRef {
  id: string;
  topicId: TopicId;
  text: string;
  comfortSummary: string;
  conversationLead: string;
  isCustom?: boolean;
}

export interface Topic {
  id: TopicId;
  name: string;
  subtitle: string;
  listenerQuestion: string;
  iconName:
    | 'Home'
    | 'HeartPulse'
    | 'Wallet'
    | 'Flower2'
    | 'Globe'
    | 'Users'
    | 'CloudSun'
    | 'Sunrise';
  accentClass: string;
  badgeClass: string;
}

export interface SearchPrompt {
  id: string;
  title: string;
  audience: string;
  message: string;
  followUpHint: string;
  iconName: 'Building2' | 'MapPin' | 'Store' | 'Landmark' | 'MessageSquare';
  isCustom?: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface UserPreferences {
  theme: ThemeMode;
  fontScale: 0 | 1 | 2 | 3;
}

export interface MinistryStoreData {
  version: number;
  favorites: string[];
  customScriptures: Scripture[];
  customSearchPrompts: SearchPrompt[];
  editedDefaultPrompts: Record<string, string>;
  greetingMessage: string;
  preferences: UserPreferences;
}
