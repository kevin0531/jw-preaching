import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Eye,
  HandMetal,
  Plus,
  Search,
  Star,
  UserRoundCheck,
  X,
} from 'lucide-react';
import { TOPICS, TOPIC_BY_ID } from '../data/topics';
import {
  buildCmnHantUrl,
  buildTssUrl,
  formatDisplayText,
  formatReference,
} from '../utils/jwLinks';
import { TopicIcon } from './TopicIcon';
import type { Scripture, TopicId } from '../types/ministry';

interface TopicGridProps {
  greetingMessage: string;
  listenerMode: boolean;
  searchQuery: string;
  showFavoritesOnly: boolean;
  scriptures: Scripture[];
  favorites: string[];
  onToggleListenerMode: () => void;
  onSearchChange: (value: string) => void;
  onToggleFavoritesOnly: (next: boolean) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onOpenScripture: (scripture: Scripture) => void;
  onToggleFavorite: (id: string) => void;
  onOpenAddCustom: () => void;
}

export function TopicGrid({
  greetingMessage,
  listenerMode,
  searchQuery,
  showFavoritesOnly,
  scriptures,
  favorites,
  onToggleListenerMode,
  onSearchChange,
  onToggleFavoritesOnly,
  onSelectTopic,
  onOpenScripture,
  onToggleFavorite,
  onOpenAddCustom,
}: TopicGridProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const countByTopic = new Map<TopicId, number>();
  for (const s of scriptures) {
    countByTopic.set(s.topicId, (countByTopic.get(s.topicId) ?? 0) + 1);
  }

  const filteredScriptures = scriptures.filter((s) => {
    if (showFavoritesOnly && !favorites.includes(s.id)) return false;
    if (!normalizedQuery) return showFavoritesOnly;
    const topicName = TOPIC_BY_ID.get(s.topicId)?.name ?? '';
    const refText = formatReference(s);
    return (
      topicName.toLowerCase().includes(normalizedQuery) ||
      refText.toLowerCase().includes(normalizedQuery) ||
      s.bookName.toLowerCase().includes(normalizedQuery) ||
      s.text.toLowerCase().includes(normalizedQuery) ||
      s.comfortSummary.toLowerCase().includes(normalizedQuery)
    );
  });

  const showingDirectList = !listenerMode && (showFavoritesOnly || normalizedQuery.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-12 pt-5 sm:px-6">
      {/* Greeting card for handing the phone to the listener */}
      <section
        aria-label="破冰問候語"
        className={`rounded-2xl border transition-colors ${
          listenerMode
            ? 'border-[var(--brand-blue)] bg-[var(--bg-surface)] p-6 sm:p-8'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5'
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-[65ch]">
            <h1
              className={`font-bold tracking-tight text-[var(--ink-primary)] ${
                listenerMode ? 'text-2xl leading-snug sm:text-3xl' : 'text-lg leading-relaxed sm:text-xl'
              }`}
            >
              {greetingMessage}
            </h1>
            {listenerMode && (
              <p className="mt-2.5 text-base text-[var(--ink-secondary)]">
                請點選您最感興趣的卡片，我想分享一段簡短又鼓勵人的聖經經文給您看。
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleListenerMode}
            aria-pressed={listenerMode}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold ${
              listenerMode
                ? 'bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]'
                : 'border border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--brand-blue-ink)] hover:brightness-95'
            }`}
          >
            {listenerMode ? (
              <>
                <UserRoundCheck className="h-4 w-4" aria-hidden="true" />
                <span>切回傳道員模式</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>給對方看模式</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Publisher search, favorites filter & add custom button (hidden in Listener Mode) */}
      {!listenerMode && (
        <section aria-label="篩選與搜尋" className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="scripture-search" className="visually-hidden">
              搜尋議題、書卷或經文關鍵字
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              id="scripture-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜尋議題、書卷或關鍵字（如：眼淚、朋友、箴言）"
              className="min-h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-10 pr-10 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="清除搜尋文字"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavoritesOnly(!showFavoritesOnly)}
              aria-pressed={showFavoritesOnly}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                showFavoritesOnly
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--brand-blue-ink)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Star
                className={`h-4 w-4 ${showFavoritesOnly ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>常用收藏（{favorites.length}）</span>
            </button>

            <button
              type="button"
              onClick={onOpenAddCustom}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>新增經文</span>
            </button>
          </div>
        </section>
      )}

      {/* Either direct search/favorites results OR 8-topic grid */}
      {showingDirectList ? (
        <section aria-label="符合條件的經文">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              {showFavoritesOnly && !normalizedQuery
                ? `常用收藏經文（${filteredScriptures.length} 節）`
                : `搜尋結果（${filteredScriptures.length} 節）`}
            </h2>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onToggleFavoritesOnly(false);
              }}
              className="text-sm font-semibold text-[var(--brand-blue)] hover:underline"
            >
              返回 8 大議題
            </button>
          </div>

          {filteredScriptures.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
              <p className="text-base font-semibold text-[var(--ink-primary)]">
                找不到符合條件的經文
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                可以換個關鍵字試試，或點右上角「新增經文」加入您常用的經文。
              </p>
            </div>
          ) : (
            <ul role="list" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredScriptures.map((s) => {
                const topic = TOPIC_BY_ID.get(s.topicId);
                const isFav = favorites.includes(s.id);
                const refLabel = formatReference(s);
                const cmnUrl = buildCmnHantUrl(s);
                const tssInfo = buildTssUrl(s);
                return (
                  <li
                    key={s.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--brand-blue)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-[var(--ink-primary)]">
                            {refLabel}
                          </span>
                          {topic && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${topic.accentClass}`}
                            >
                              {topic.name}
                            </span>
                          )}
                          {s.isCustom && (
                            <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                              自訂
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(s.id)}
                          aria-pressed={isFav}
                          aria-label={
                            isFav
                              ? `取消收藏 ${refLabel}`
                              : `收藏 ${refLabel}`
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              isFav
                                ? 'fill-[var(--warm-amber-ink)] text-[var(--warm-amber-ink)]'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <p className="mt-2 text-sm font-medium text-[var(--brand-blue-ink)]">
                        {s.comfortSummary}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {formatDisplayText(s.text)}
                      </p>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <a
                        href={cmnUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`在 JW.ORG 開啟 ${refLabel} 繁體中文精讀本`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--brand-blue-soft)] px-2.5 py-1 text-[var(--brand-blue-ink)] no-underline hover:brightness-95"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>繁體中文精讀本</span>
                        <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
                      </a>
                      <a
                        href={tssInfo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={
                          tssInfo.hasTssBook
                            ? `在 JW.ORG 觀看 ${refLabel} 台灣手語（TSS）`
                            : `開啟 JW.ORG 台灣手語聖經卷目總覽（${refLabel} 尚未收錄）`
                        }
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--brand-teal-soft)] px-2.5 py-1 text-[var(--brand-teal-ink)] no-underline hover:brightness-95"
                      >
                        <HandMetal className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tssInfo.hasTssBook ? '台灣手語（TSS）' : '台灣手語總覽'}</span>
                        <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenScripture(s)}
                      className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
                    >
                      <span>開啟大字給對方看</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <section aria-label="生活大議題分類">
          <ul
            role="list"
            className={`grid gap-3.5 ${
              listenerMode
                ? 'grid-cols-2 sm:grid-cols-2 md:grid-cols-4'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
            }`}
          >
            {TOPICS.map((topic) => {
              const count = countByTopic.get(topic.id) ?? 0;
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className={`group flex h-full w-full flex-col items-start justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--brand-blue)] active:bg-[var(--bg-subtle)] ${
                      listenerMode ? 'min-h-40 p-5 sm:min-h-44 sm:p-6' : 'min-h-36 p-4 sm:p-5'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${topic.accentClass}`}
                      >
                        <TopicIcon name={topic.iconName} className="h-6 w-6" />
                      </span>
                      {!listenerMode && (
                        <span className="text-xs font-semibold text-[var(--ink-muted)]">
                          {count} 節
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <span
                        className={`block font-bold text-[var(--ink-primary)] ${
                          listenerMode ? 'text-xl sm:text-2xl' : 'text-lg'
                        }`}
                      >
                        {topic.name}
                      </span>
                      <span
                        className={`mt-1 block leading-snug text-[var(--ink-secondary)] ${
                          listenerMode ? 'text-sm' : 'text-xs sm:text-sm'
                        }`}
                      >
                        {topic.subtitle}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
