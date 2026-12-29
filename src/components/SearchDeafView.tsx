import { useEffect, useId, useMemo, useState } from 'react';
import {
  AArrowDown,
  AArrowUp,
  CheckCircle2,
  Eraser,
  ExternalLink,
  HandMetal,
  HeartHandshake,
  MessageSquarePlus,
  Pencil,
  QrCode,
  RotateCcw,
  RotateCw,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_SEARCH_PROMPTS,
  THANK_YOU_MESSAGES,
} from '../data/searchPrompts';
import { useNativeDialog } from '../hooks/useNativeDialog';
import { JW_TSS_BIBLE_INDEX, JW_TSS_HOME } from '../utils/jwLinks';
import { QrShareDialog, type QrLinkItem } from './QrShareDialog';
import { TopicIcon } from './TopicIcon';
import type { SearchPrompt } from '../types/ministry';

interface SearchDeafViewProps {
  customPrompts: SearchPrompt[];
  editedDefaultPrompts: Record<string, string>;
  fontScale: 0 | 1 | 2 | 3;
  onAdjustFontScale: (delta: -1 | 1) => void;
  onSavePrompt: (prompt: SearchPrompt) => void;
  onResetDefaultPrompt: (promptId: string) => void;
  onDeleteCustomPrompt: (promptId: string) => void;
}

const PROMPT_FONT_CLASSES: Record<0 | 1 | 2 | 3, string> = {
  0: 'text-xl sm:text-2xl',
  1: 'text-2xl sm:text-[1.7rem]',
  2: 'text-[1.65rem] sm:text-[2rem]',
  3: 'text-[1.95rem] sm:text-[2.35rem]',
};

type ReplyMode = 'none' | 'know' | 'thanks';

export function SearchDeafView({
  customPrompts,
  editedDefaultPrompts,
  fontScale,
  onAdjustFontScale,
  onSavePrompt,
  onResetDefaultPrompt,
  onDeleteCustomPrompt,
}: SearchDeafViewProps) {
  const allPrompts = useMemo<SearchPrompt[]>(() => {
    const defaults = DEFAULT_SEARCH_PROMPTS.map((p) => ({
      ...p,
      message: editedDefaultPrompts[p.id] ?? p.message,
    }));
    return [...defaults, ...customPrompts];
  }, [customPrompts, editedDefaultPrompts]);

  const [selectedId, setSelectedId] = useState<string>(allPrompts[0].id);
  const [isFlipped, setIsFlipped] = useState(false);
  const [replyMode, setReplyMode] = useState<ReplyMode>('none');
  const [replyNote, setReplyNote] = useState('');
  const [qrOpen, setQrOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<SearchPrompt | null>(null);

  const activePrompt =
    allPrompts.find((p) => p.id === selectedId) ?? allPrompts[0];

  const isEditedDefault =
    !activePrompt.isCustom && Boolean(editedDefaultPrompts[activePrompt.id]);

  const qrLinks: QrLinkItem[] = [
    {
      id: 'tss',
      label: '台灣手語官網',
      description: 'JW.ORG 台灣手語首頁 — 免費手語聖經與家庭生活鼓勵影片',
      url: JW_TSS_HOME,
    },
    {
      id: 'cmn-hant',
      label: '台灣手語聖經',
      description: 'JW.ORG 台灣手語《聖經新世界譯本》聖經卷目',
      url: JW_TSS_BIBLE_INDEX,
    },
  ];

  const handleSelectPrompt = (id: string) => {
    setSelectedId(id);
    setReplyMode('none');
  };

  const handleOpenNewPrompt = () => {
    setEditingPrompt(null);
    setEditorOpen(true);
  };

  const handleOpenEditActive = () => {
    setEditingPrompt(activePrompt);
    setEditorOpen(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pb-12 pt-5 sm:px-6">
      {/* Intro & Scenario Selector */}
      <section aria-label="選擇詢問情境">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-[var(--ink-primary)] sm:text-2xl">
              尋找聾人溝通卡
            </h1>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
              點選現場情境出示大字詢問卡，讓大樓管理員、店家或鄰居一眼看懂並輕鬆回覆
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenNewPrompt}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-teal-hover)]"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>新增自訂問句</span>
          </button>
        </div>

        <ul role="list" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {allPrompts.map((prompt) => {
            const active = prompt.id === activePrompt.id;
            return (
              <li key={prompt.id}>
                <button
                  type="button"
                  onClick={() => handleSelectPrompt(prompt.id)}
                  aria-pressed={active}
                  className={`flex h-full w-full flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)] text-[var(--brand-teal-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--brand-teal)]'
                  }`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-[var(--brand-teal)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <TopicIcon name={prompt.iconName} className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="block text-sm font-bold leading-snug sm:text-base">
                      {prompt.title}
                    </span>
                    <span className="mt-0.5 block text-xs opacity-80">
                      {prompt.audience}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Main Large-Print Question Stage (180-deg flippable) */}
      <section aria-label="給對方看的大字詢問卡">
        <div
          className={`flip-stage rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 ${
            isFlipped ? 'is-flipped' : ''
          }`}
        >
          {replyMode === 'thanks' ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]">
                <ThumbsUp className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                {THANK_YOU_MESSAGES.unknown.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-[40ch] text-lg leading-relaxed text-[var(--ink-secondary)] sm:text-xl">
                {THANK_YOU_MESSAGES.unknown.body}
              </p>
              <button
                type="button"
                onClick={() => setReplyMode('none')}
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>返回詢問卡</span>
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-teal-soft)] text-[var(--brand-teal-ink)]">
                    <TopicIcon name={activePrompt.iconName} className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                      {activePrompt.title}
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {activePrompt.followUpHint}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleOpenEditActive}
                    aria-label="編輯此問句"
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>修改文字</span>
                  </button>
                  {isEditedDefault && (
                    <button
                      type="button"
                      onClick={() => onResetDefaultPrompt(activePrompt.id)}
                      aria-label="還原預設問句"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  {activePrompt.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCustomPrompt(activePrompt.id);
                        setSelectedId(DEFAULT_SEARCH_PROMPTS[0].id);
                      }}
                      aria-label={`刪除自訂問句 ${activePrompt.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <p
                className={`prompt-body-text font-semibold text-[var(--ink-primary)] ${PROMPT_FONT_CLASSES[fontScale]}`}
              >
                {activePrompt.message}
              </p>

              {/* Quick Reply Buttons for the hearing person */}
              <div className="mt-7 border-t border-[var(--border-subtle)] pt-5">
                <p className="mb-3 text-sm font-semibold text-[var(--ink-secondary)]">
                  您可以直接點選下方按鈕回覆我：
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setReplyMode(replyMode === 'know' ? 'none' : 'know')}
                    aria-expanded={replyMode === 'know'}
                    className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-xl px-4 text-base font-bold transition-colors ${
                      replyMode === 'know'
                        ? 'bg-[var(--brand-teal)] text-white'
                        : 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal-ink)] hover:brightness-95'
                    }`}
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>有，我知道／我認識</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[var(--brand-blue-soft)] px-4 text-base font-bold text-[var(--brand-blue-ink)] transition-colors hover:brightness-95"
                  >
                    <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>我可以幫忙轉交資訊</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReplyMode('thanks')}
                    className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-base font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <span>不清楚／沒聽說</span>
                  </button>
                </div>
              </div>

              {/* Temporary Large-Text Reply Scratchpad */}
              {replyMode === 'know' && (
                <div className="mt-5 rounded-2xl border border-[var(--brand-teal)] bg-[var(--bg-canvas)] p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor="listener-reply-pad"
                      className="text-sm font-bold text-[var(--brand-teal-ink)]"
                    >
                      請直接在此打字回覆（例如大概位置或方便聯絡的時間）：
                    </label>
                    {replyNote && (
                      <button
                        type="button"
                        onClick={() => setReplyNote('')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--danger)]"
                      >
                        <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>一鍵清空</span>
                      </button>
                    )}
                  </div>
                  <textarea
                    id="listener-reply-pad"
                    rows={3}
                    value={replyNote}
                    onChange={(e) => setReplyNote(e.target.value)}
                    placeholder="此處為現場臨時寫字板，關閉或清空後不會上傳或留存他人個資"
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 text-xl leading-relaxed text-[var(--ink-primary)]"
                  />
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <span>提示：現場對話結束後請點「一鍵清空」，保護對方隱私。</span>
                    <button
                      type="button"
                      onClick={() => setQrOpen(true)}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--brand-teal-link)] hover:underline"
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>順便給對方拍台灣手語官網 QR Code</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Presentation Utility Bar */}
      <section
        aria-label="顯示與分享控制"
        className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAdjustFontScale(-1)}
            disabled={fontScale === 0}
            aria-label="縮小問句字體"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
          >
            <AArrowDown className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onAdjustFontScale(1)}
            disabled={fontScale === 3}
            aria-label="放大問句字體"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
          >
            <AArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsFlipped((v) => !v)}
            aria-pressed={isFlipped}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold ${
              isFlipped
                ? 'border-[var(--brand-blue)] bg-[var(--brand-blue)] text-white'
                : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            <span>{isFlipped ? '恢復正向' : '180° 翻轉'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-teal-hover)]"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>出示台灣手語 QR Code</span>
          </button>
          <a
            href={JW_TSS_HOME}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--brand-teal-ink)] no-underline hover:bg-[var(--bg-subtle)]"
          >
            <HandMetal className="h-4 w-4" aria-hidden="true" />
            <span>開啟 JW 台灣手語</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <QrShareDialog
        open={qrOpen}
        title="轉交 JW.ORG 台灣手語網站"
        subtitle={THANK_YOU_MESSAGES.handover.body}
        links={qrLinks}
        initialTab="tss"
        onClose={() => setQrOpen(false)}
      />

      <SearchPromptEditorDialog
        open={editorOpen}
        editingPrompt={editingPrompt}
        onSave={(prompt) => {
          onSavePrompt(prompt);
          setSelectedId(prompt.id);
        }}
        onClose={() => setEditorOpen(false)}
      />
    </div>
  );
}

interface SearchPromptEditorDialogProps {
  open: boolean;
  editingPrompt: SearchPrompt | null;
  onSave: (prompt: SearchPrompt) => void;
  onClose: () => void;
}

function SearchPromptEditorDialog({
  open,
  editingPrompt,
  onSave,
  onClose,
}: SearchPromptEditorDialogProps) {
  const titleId = useId();
  const dialogRef = useNativeDialog(open, onClose, true);
  const [title, setTitle] = useState(editingPrompt?.title ?? '');
  const [audience, setAudience] = useState(editingPrompt?.audience ?? '');
  const [message, setMessage] = useState(editingPrompt?.message ?? '');

  useEffect(() => {
    if (!open) return;
    setTitle(editingPrompt?.title ?? '');
    setAudience(editingPrompt?.audience ?? '現場對象');
    setMessage(editingPrompt?.message ?? '');
  }, [open, editingPrompt]);

  const isEditingDefault = Boolean(editingPrompt && !editingPrompt.isCustom);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (isEditingDefault && editingPrompt) {
      onSave({
        ...editingPrompt,
        message: message.trim(),
      });
    } else {
      onSave({
        id:
          editingPrompt?.id ??
          `custom-prompt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: title.trim() || '自訂尋訪問句',
        audience: audience.trim() || '現場對象',
        message: message.trim(),
        followUpHint: '傳道員自訂問句',
        iconName: 'MessageSquare',
        isCustom: true,
      });
    }
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="app-dialog" aria-labelledby={titleId}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <h1 id={titleId} className="text-lg font-bold text-[var(--ink-primary)]">
          {editingPrompt ? `修改問句：${editingPrompt.title}` : '新增自訂尋找聾人問句'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉問句編輯視窗"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-5 py-4">
        {!isEditingDefault && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prompt-title"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                情境名稱
              </label>
              <input
                id="prompt-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：醫院候診區／學校警衛室"
                className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="prompt-audience"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                適用對象
              </label>
              <input
                id="prompt-audience"
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="例如：服務台人員、志工"
                className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="prompt-message"
            className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
          >
            給對方看的詢問內容
          </label>
          <textarea
            id="prompt-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="輸入禮貌清晰的大字詢問內容..."
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-base leading-relaxed text-[var(--ink-primary)]"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            取消
          </button>
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-[var(--brand-teal)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-teal-hover)]"
          >
            儲存問句
          </button>
        </div>
      </form>
    </dialog>
  );
}
