import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ExternalLink,
  HandMetal,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  buildCmnHantUrl,
  buildTssUrl,
  formatDisplayText,
  formatReference,
} from '../utils/jwLinks';
import { TopicIcon } from './TopicIcon';
import type { Scripture, Topic } from '../types/ministry';

interface ScriptureListProps {
  topic: Topic;
  scriptures: Scripture[];
  favorites: string[];
  listenerMode: boolean;
  onBack: () => void;
  onSelectScripture: (scripture: Scripture) => void;
  onToggleFavorite: (id: string) => void;
  onAddCustom: () => void;
  onEditCustom: (scripture: Scripture) => void;
  onDeleteCustom: (id: string) => void;
}

export function ScriptureList({
  topic,
  scriptures,
  favorites,
  listenerMode,
  onBack,
  onSelectScripture,
  onToggleFavorite,
  onAddCustom,
  onEditCustom,
  onDeleteCustom,
}: ScriptureListProps) {
  // Favorites float to top for faster ministry access
  const sorted = [...scriptures].sort((a, b) => {
    const aFav = favorites.includes(a.id) ? 0 : 1;
    const bFav = favorites.includes(b.id) ? 0 : 1;
    return aFav - bFav;
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-12 pt-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>選擇其他議題</span>
        </button>

        {!listenerMode && (
          <button
            type="button"
            onClick={onAddCustom}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>新增經文到此議題</span>
          </button>
        )}
      </div>

      {/* Topic header */}
      <header className="flex items-start gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <span
          className={`inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-xl ${topic.accentClass}`}
        >
          <TopicIcon name={topic.iconName} className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-primary)]">
            {topic.name}
          </h1>
          <p className="mt-1 text-base text-[var(--ink-secondary)]">
            {topic.listenerQuestion}
          </p>
          <p className="mt-1.5 text-xs font-medium text-[var(--ink-muted)]">
            共 {sorted.length} 節精選經文，點選任一節即可切換大字展示模式給對方看
          </p>
        </div>
      </header>

      {/* Scripture selection cards */}
      <ul role="list" className="flex flex-col gap-3.5">
        {sorted.map((scripture) => {
          const isFav = favorites.includes(scripture.id);
          const refLabel = formatReference(scripture);
          const cmnUrl = buildCmnHantUrl(scripture);
          const tssInfo = buildTssUrl(scripture);

          return (
            <li
              key={scripture.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--brand-blue)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                      {refLabel}
                    </h2>
                    {scripture.isCustom && (
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-secondary)]">
                        自訂經文
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--brand-blue-ink)]">
                    {scripture.comfortSummary}
                  </p>
                </div>

                {!listenerMode && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(scripture.id)}
                      aria-pressed={isFav}
                      aria-label={isFav ? `取消收藏 ${refLabel}` : `收藏 ${refLabel}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          isFav
                            ? 'fill-[var(--warm-amber-ink)] text-[var(--warm-amber-ink)]'
                            : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {scripture.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditCustom(scripture)}
                          aria-label={`編輯 ${refLabel}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustom(scripture.id)}
                          aria-label={`刪除 ${refLabel}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <p className="scripture-body-text mt-3 line-clamp-3 text-base text-[var(--ink-primary)]">
                {formatDisplayText(scripture.text)}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <a
                    href={cmnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`在 JW.ORG 開啟 ${refLabel} 繁體中文精讀本`}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--brand-blue-soft)] px-3 py-1.5 text-[var(--brand-blue-ink)] no-underline transition-colors hover:brightness-95"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>繁體中文精讀本</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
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
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--brand-teal-soft)] px-3 py-1.5 text-[var(--brand-teal-ink)] no-underline transition-colors hover:brightness-95"
                  >
                    <HandMetal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tssInfo.hasTssBook ? '台灣手語（TSS）' : '台灣手語總覽'}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectScripture(scripture)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
                >
                  <span>給對方看這節</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
