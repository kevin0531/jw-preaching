import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  MapPin,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { DEFAULT_SCRIPTURES } from './data/defaultScriptures';
import { TOPIC_BY_ID } from './data/topics';
import { useMinistryStore } from './hooks/useMinistryStore';
import { PresentationView } from './components/PresentationView';
import { ScriptureFormDialog } from './components/ScriptureFormDialog';
import { ScriptureList } from './components/ScriptureList';
import { SearchDeafView } from './components/SearchDeafView';
import { SettingsDialog } from './components/SettingsDialog';
import { TopicGrid } from './components/TopicGrid';
import { formatReference } from './utils/jwLinks';
import type { Scripture, TopicId } from './types/ministry';

type AppTab = 'scriptures' | 'search-deaf';

export function App() {
  const store = useMinistryStore();
  const { data } = store;

  const [activeTab, setActiveTab] = useState<AppTab>('scriptures');
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId | null>(null);
  const [presentingScriptureId, setPresentingScriptureId] = useState<string | null>(null);
  const [listenerMode, setListenerMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingScripture, setEditingScripture] = useState<Scripture | null>(null);

  const allScriptures = useMemo<Scripture[]>(() => {
    return [...data.customScriptures, ...DEFAULT_SCRIPTURES];
  }, [data.customScriptures]);

  const selectedTopic = selectedTopicId ? TOPIC_BY_ID.get(selectedTopicId) ?? null : null;

  const presentingScripture = presentingScriptureId
    ? allScriptures.find((s) => s.id === presentingScriptureId) ?? null
    : null;

  const topicScriptures = useMemo(() => {
    const targetTopic = presentingScripture?.topicId ?? selectedTopicId;
    if (!targetTopic) return [];
    return allScriptures.filter((s) => s.topicId === targetTopic);
  }, [allScriptures, presentingScripture?.topicId, selectedTopicId]);

  // Keep document title descriptive for accessibility & browser tabs
  useEffect(() => {
    if (presentingScripture) {
      document.title = `${formatReference(presentingScripture)}｜傳道經文卡`;
    } else if (activeTab === 'search-deaf') {
      document.title = '尋找聾人溝通卡｜傳道經文卡';
    } else if (selectedTopic) {
      document.title = `${selectedTopic.name}經文｜傳道經文卡`;
    } else {
      document.title = '傳道經文卡｜聽障傳道員現場輔助';
    }
  }, [presentingScripture, activeTab, selectedTopic]);

  const handleOpenAddCustom = () => {
    setEditingScripture(null);
    setFormOpen(true);
  };

  const handleOpenEditCustom = (scripture: Scripture) => {
    setEditingScripture(scripture);
    setFormOpen(true);
  };

  // Fullscreen Presentation Mode takes over cleanly without extra chrome
  if (presentingScripture) {
    return (
      <PresentationView
        scripture={presentingScripture}
        siblingScriptures={topicScriptures}
        isFavorite={data.favorites.includes(presentingScripture.id)}
        theme={data.preferences.theme}
        fontScale={data.preferences.fontScale}
        onBack={() => setPresentingScriptureId(null)}
        onSelectSibling={(next) => setPresentingScriptureId(next.id)}
        onToggleFavorite={store.toggleFavorite}
        onToggleTheme={store.toggleTheme}
        onAdjustFontScale={store.adjustFontScale}
      />
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-lg bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-white"
      >
        跳至主要內容
      </a>

      {/* Compact single-row top navigation */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-14 w-full max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('scriptures');
              setSelectedTopicId(null);
              setSearchQuery('');
              setShowFavoritesOnly(false);
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl px-1.5 text-left hover:bg-[var(--bg-subtle)]"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg"
            />
            <span className="text-base font-bold tracking-tight text-[var(--ink-primary)]">
              傳道經文卡
            </span>
          </button>

          {/* Primary two-mode navigation: Scripture Care vs. Search for Deaf */}
          <nav
            aria-label="主要功能切換"
            className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1"
          >
            <button
              type="button"
              onClick={() => setActiveTab('scriptures')}
              aria-current={activeTab === 'scriptures' ? 'page' : undefined}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors sm:text-sm ${
                activeTab === 'scriptures'
                  ? 'bg-[var(--brand-blue)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>經文關懷</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('search-deaf');
                setListenerMode(false);
              }}
              aria-current={activeTab === 'search-deaf' ? 'page' : undefined}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors sm:text-sm ${
                activeTab === 'search-deaf'
                  ? 'bg-[var(--brand-teal)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>尋找聾人</span>
            </button>
          </nav>

          {/* Utility controls (hidden while handing phone to listener) */}
          {!listenerMode && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={store.toggleTheme}
                aria-label={
                  data.preferences.theme === 'dark' ? '切換日間模式' : '切換夜間模式'
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                {data.preferences.theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="開啟設定與本機備份"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {activeTab === 'search-deaf' ? (
          <SearchDeafView
            customPrompts={data.customSearchPrompts}
            editedDefaultPrompts={data.editedDefaultPrompts}
            fontScale={data.preferences.fontScale}
            onAdjustFontScale={store.adjustFontScale}
            onSavePrompt={store.saveSearchPrompt}
            onResetDefaultPrompt={store.resetDefaultPrompt}
            onDeleteCustomPrompt={store.deleteCustomSearchPrompt}
          />
        ) : selectedTopic ? (
          <ScriptureList
            topic={selectedTopic}
            scriptures={topicScriptures}
            favorites={data.favorites}
            listenerMode={listenerMode}
            onBack={() => setSelectedTopicId(null)}
            onSelectScripture={(s) => setPresentingScriptureId(s.id)}
            onToggleFavorite={store.toggleFavorite}
            onAddCustom={handleOpenAddCustom}
            onEditCustom={handleOpenEditCustom}
            onDeleteCustom={store.deleteCustomScripture}
          />
        ) : (
          <TopicGrid
            greetingMessage={data.greetingMessage}
            listenerMode={listenerMode}
            searchQuery={searchQuery}
            showFavoritesOnly={showFavoritesOnly}
            scriptures={allScriptures}
            favorites={data.favorites}
            onToggleListenerMode={() => setListenerMode((v) => !v)}
            onSearchChange={setSearchQuery}
            onToggleFavoritesOnly={setShowFavoritesOnly}
            onSelectTopic={(id) => setSelectedTopicId(id)}
            onOpenScripture={(s) => {
              setSelectedTopicId(s.topicId);
              setPresentingScriptureId(s.id);
            }}
            onToggleFavorite={store.toggleFavorite}
            onOpenAddCustom={handleOpenAddCustom}
          />
        )}
      </main>

      {!listenerMode && (
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 text-center text-xs text-[var(--ink-muted)]">
          <p className="px-4">
            經文原文與影音來源皆以{' '}
            <a
              href="https://www.jw.org/cmn-hant/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--brand-blue-link)] hover:underline"
            >
              JW.ORG 繁體中文
            </a>{' '}
            與{' '}
            <a
              href="https://www.jw.org/tss/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--brand-teal-link)] hover:underline"
            >
              JW.ORG 台灣手語（TSS）
            </a>{' '}
            官網為準
          </p>
        </footer>
      )}

      <ScriptureFormDialog
        open={formOpen}
        defaultTopicId={selectedTopicId ?? 'family'}
        editingScripture={editingScripture}
        onSave={store.saveCustomScripture}
        onClose={() => {
          setFormOpen(false);
          setEditingScripture(null);
        }}
      />

      <SettingsDialog
        open={settingsOpen}
        greetingMessage={data.greetingMessage}
        theme={data.preferences.theme}
        customCount={data.customScriptures.length}
        onUpdateGreeting={store.setGreetingMessage}
        onSetTheme={store.setTheme}
        onExportJson={store.exportBackupJson}
        onImportJson={store.importBackupJson}
        onResetAll={store.resetAllSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
