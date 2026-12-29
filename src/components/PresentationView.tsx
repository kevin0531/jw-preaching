import { useState } from 'react';
import {
  AArrowDown,
  AArrowUp,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HandMetal,
  Moon,
  QrCode,
  RotateCw,
  Star,
  Sun,
} from 'lucide-react';
import { TOPIC_BY_ID } from '../data/topics';
import {
  buildCmnHantUrl,
  buildTssUrl,
  formatDisplayText,
  formatReference,
} from '../utils/jwLinks';
import { QrShareDialog, type QrLinkItem } from './QrShareDialog';
import type { Scripture, ThemeMode } from '../types/ministry';

interface PresentationViewProps {
  scripture: Scripture;
  siblingScriptures: Scripture[];
  isFavorite: boolean;
  theme: ThemeMode;
  fontScale: 0 | 1 | 2 | 3;
  onBack: () => void;
  onSelectSibling: (scripture: Scripture) => void;
  onToggleFavorite: (id: string) => void;
  onToggleTheme: () => void;
  onAdjustFontScale: (delta: -1 | 1) => void;
}

const FONT_SCALE_CLASSES: Record<0 | 1 | 2 | 3, string> = {
  0: 'text-xl sm:text-2xl',
  1: 'text-2xl sm:text-[1.75rem]',
  2: 'text-[1.7rem] sm:text-[2.1rem]',
  3: 'text-[2rem] sm:text-[2.5rem]',
};

const LEAD_SCALE_CLASSES: Record<0 | 1 | 2 | 3, string> = {
  0: 'text-sm sm:text-base',
  1: 'text-base sm:text-lg',
  2: 'text-lg sm:text-xl',
  3: 'text-xl sm:text-2xl',
};

export function PresentationView({
  scripture,
  siblingScriptures,
  isFavorite,
  theme,
  fontScale,
  onBack,
  onSelectSibling,
  onToggleFavorite,
  onToggleTheme,
  onAdjustFontScale,
}: PresentationViewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showLead, setShowLead] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);

  const topic = TOPIC_BY_ID.get(scripture.topicId);
  const refLabel = formatReference(scripture);
  const cmnUrl = buildCmnHantUrl(scripture);
  const tssInfo = buildTssUrl(scripture);

  const currentIdx = siblingScriptures.findIndex((s) => s.id === scripture.id);
  const prevScripture =
    currentIdx > 0 ? siblingScriptures[currentIdx - 1] : null;
  const nextScripture =
    currentIdx >= 0 && currentIdx < siblingScriptures.length - 1
      ? siblingScriptures[currentIdx + 1]
      : null;

  const qrLinks: QrLinkItem[] = [
    {
      id: 'cmn-hant',
      label: '繁體中文精讀本',
      description: `${refLabel} — JW.ORG《聖經新世界譯本》繁體中文精讀本`,
      url: cmnUrl,
    },
    {
      id: 'tss',
      label: '台灣手語（TSS）',
      description: tssInfo.hasTssBook
        ? `${refLabel} — JW.ORG 台灣手語聖經影片`
        : 'JW.ORG 台灣手語聖經卷目總覽',
      url: tssInfo.url,
      badgeText: tssInfo.hasTssBook
        ? undefined
        : '此卷目前尚無台灣手語版本，掃描後將開啟 TSS 聖經卷目總覽頁。',
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)]">
      {/* Compact minimal top bar */}
      <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-2 px-3 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>返回{topic ? `「${topic.name}」` : '清單'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(scripture.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `取消收藏 ${refLabel}` : `收藏 ${refLabel}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <Star
                className={`h-4 w-4 ${
                  isFavorite
                    ? 'fill-[var(--warm-amber-ink)] text-[var(--warm-amber-ink)]'
                    : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切換日間模式' : '切換夜間模式'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main readable scripture stage (flippable 180 deg for face-to-face viewing) */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-6 sm:px-6">
        <article
          className={`flip-stage rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 ${
            isFlipped ? 'is-flipped' : ''
          }`}
        >
          {/* Optional conversation lead */}
          {showLead && scripture.conversationLead && (
            <p
              className={`mb-5 font-medium leading-relaxed text-[var(--ink-secondary)] ${LEAD_SCALE_CLASSES[fontScale]}`}
            >
              {scripture.conversationLead}
            </p>
          )}

          {/* Scripture heading / citation */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[var(--brand-blue-ink)] sm:text-2xl">
              {refLabel}
            </h1>
            {topic && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${topic.accentClass}`}
              >
                {topic.name}
              </span>
            )}
          </div>

          {/* Verbatim JW.org NWT Scripture Body */}
          <blockquote className="m-0">
            <p
              className={`scripture-body-text font-medium text-[var(--ink-primary)] ${FONT_SCALE_CLASSES[fontScale]}`}
            >
              {formatDisplayText(scripture.text)}
            </p>
          </blockquote>

          {/* Official JW.ORG Dual Source Links */}
          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
            <p className="mb-3 text-xs font-semibold text-[var(--ink-muted)]">
              資料來源：JW.ORG《聖經新世界譯本》官方雙連結
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={cmnUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-between gap-3 rounded-xl bg-[var(--brand-blue)] px-4 py-3 text-white no-underline transition-colors hover:bg-[var(--brand-blue-hover)]"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="text-left">
                    <span className="block text-sm font-bold leading-tight">
                      繁體中文精讀本
                    </span>
                    <span className="mt-0.5 block text-xs text-white/85">
                      開啟 {refLabel} 原文與注釋
                    </span>
                  </span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={tssInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-between gap-3 rounded-xl bg-[var(--brand-teal)] px-4 py-3 text-white no-underline transition-colors hover:bg-[var(--brand-teal-hover)]"
              >
                <span className="flex items-center gap-2.5">
                  <HandMetal className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="text-left">
                    <span className="block text-sm font-bold leading-tight">
                      台灣手語（TSS）
                    </span>
                    <span className="mt-0.5 block text-xs text-white/85">
                      {tssInfo.hasTssBook
                        ? `觀看 ${refLabel} 手語影片`
                        : '此卷尚無手語版（開啟總覽）'}
                    </span>
                  </span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        {/* Sibling navigation (prev / next within topic) */}
        {siblingScriptures.length > 1 && (
          <nav
            aria-label="切換同議題其他經文"
            className="mt-4 flex items-center justify-between gap-2"
          >
            <button
              type="button"
              disabled={!prevScripture}
              onClick={() => prevScripture && onSelectSibling(prevScripture)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{prevScripture ? formatReference(prevScripture) : '已是第一節'}</span>
            </button>
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {currentIdx + 1} / {siblingScriptures.length}
            </span>
            <button
              type="button"
              disabled={!nextScripture}
              onClick={() => nextScripture && onSelectSibling(nextScripture)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>{nextScripture ? formatReference(nextScripture) : '已是最後一節'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </main>

      {/* Low-noise bottom presentation toolbar */}
      <footer className="sticky bottom-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Font size controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdjustFontScale(-1)}
              disabled={fontScale === 0}
              aria-label="縮小字體"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
            >
              <AArrowDown className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustFontScale(1)}
              disabled={fontScale === 3}
              aria-label="放大字體"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
            >
              <AArrowUp className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowLead((v) => !v)}
              aria-pressed={showLead}
              className={`min-h-11 rounded-xl border px-3 text-xs font-semibold sm:text-sm ${
                showLead
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--brand-blue-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
              }`}
            >
              引導語
            </button>
          </div>

          {/* 180 flip & QR Share */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFlipped((v) => !v)}
              aria-pressed={isFlipped}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold sm:text-sm ${
                isFlipped
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue)] text-white'
                  : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>{isFlipped ? '恢復正向' : '180° 翻轉'}</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--brand-teal-hover)] sm:text-sm"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>QR Code</span>
            </button>
          </div>
        </div>
      </footer>

      <QrShareDialog
        open={qrOpen}
        title={`分享 ${refLabel}`}
        subtitle="讓對方用手機掃描帶回家閱讀或觀看台灣手語影片"
        links={qrLinks}
        initialTab="cmn-hant"
        onClose={() => setQrOpen(false)}
      />
    </div>
  );
}
