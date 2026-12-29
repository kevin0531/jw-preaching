import { useEffect, useId, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, X } from 'lucide-react';
import { BIBLE_BOOKS, BIBLE_BOOK_BY_NUMBER } from '../data/bibleBooks';
import { TOPICS } from '../data/topics';
import { useNativeDialog } from '../hooks/useNativeDialog';
import { buildCmnHantUrl, buildTssUrl, formatReference } from '../utils/jwLinks';
import type { Scripture, TopicId } from '../types/ministry';

interface ScriptureFormDialogProps {
  open: boolean;
  defaultTopicId?: TopicId;
  editingScripture?: Scripture | null;
  onSave: (scripture: Scripture) => void;
  onClose: () => void;
}

export function ScriptureFormDialog({
  open,
  defaultTopicId = 'family',
  editingScripture,
  onSave,
  onClose,
}: ScriptureFormDialogProps) {
  const titleId = useId();
  const dialogRef = useNativeDialog(open, onClose, true);

  const [topicId, setTopicId] = useState<TopicId>(defaultTopicId);
  const [bookNumber, setBookNumber] = useState<number>(20); // 箴言
  const [chapter, setChapter] = useState<number>(17);
  const [verseStart, setVerseStart] = useState<number>(17);
  const [verseEnd, setVerseEnd] = useState<string>('');
  const [text, setText] = useState<string>('');
  const [comfortSummary, setComfortSummary] = useState<string>('');
  const [conversationLead, setConversationLead] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    if (editingScripture) {
      setTopicId(editingScripture.topicId);
      setBookNumber(editingScripture.bookNumber);
      setChapter(editingScripture.chapter);
      setVerseStart(editingScripture.verseStart);
      setVerseEnd(editingScripture.verseEnd ? String(editingScripture.verseEnd) : '');
      setText(editingScripture.text);
      setComfortSummary(editingScripture.comfortSummary);
      setConversationLead(editingScripture.conversationLead);
    } else {
      setTopicId(defaultTopicId);
      setBookNumber(20);
      setChapter(1);
      setVerseStart(1);
      setVerseEnd('');
      setText('');
      setComfortSummary('');
      setConversationLead('');
    }
    setErrorMsg('');
  }, [open, editingScripture, defaultTopicId]);

  const selectedBook = BIBLE_BOOK_BY_NUMBER.get(bookNumber) ?? BIBLE_BOOKS[0];

  const previewRef = useMemo(() => {
    const parsedEnd = verseEnd.trim() ? Number(verseEnd) : undefined;
    return {
      bookNumber: selectedBook.number,
      bookName: selectedBook.name,
      chapter: Math.max(1, Math.min(selectedBook.chapters, Number(chapter) || 1)),
      verseStart: Math.max(1, Number(verseStart) || 1),
      verseEnd:
        parsedEnd && parsedEnd > (Number(verseStart) || 1) ? parsedEnd : undefined,
    };
  }, [selectedBook, chapter, verseStart, verseEnd]);

  const cmnUrl = buildCmnHantUrl(previewRef);
  const tssInfo = buildTssUrl(previewRef);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setErrorMsg('請輸入經文內容（建議參考 JW 官網《聖經新世界譯本》繁體中文原文）。');
      return;
    }

    const parsedEnd = verseEnd.trim() ? Number(verseEnd) : undefined;
    if (parsedEnd !== undefined && parsedEnd < verseStart) {
      setErrorMsg('結束節數不可小於起始節數。');
      return;
    }

    const id =
      editingScripture?.id ??
      `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    onSave({
      id,
      topicId,
      bookNumber: selectedBook.number,
      bookName: selectedBook.name,
      chapter: previewRef.chapter,
      verseStart: previewRef.verseStart,
      ...(previewRef.verseEnd ? { verseEnd: previewRef.verseEnd } : {}),
      text: text.trim(),
      comfortSummary:
        comfortSummary.trim() || `${formatReference(previewRef)} 帶來安慰與鼓勵`,
      conversationLead:
        conversationLead.trim() || '想跟您分享這段鼓勵人心的聖經經文：',
      isCustom: true,
    });
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="app-dialog" aria-labelledby={titleId}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <h1 id={titleId} className="text-lg font-bold text-[var(--ink-primary)]">
          {editingScripture ? '編輯自訂經文' : '新增自訂經文'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
          aria-label="關閉新增經文視窗"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 overflow-y-auto px-5 py-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="custom-topic"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              議題分類
            </label>
            <select
              id="custom-topic"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value as TopicId)}
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="custom-book"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              聖經卷目（共 66 卷）
            </label>
            <select
              id="custom-book"
              value={bookNumber}
              onChange={(e) => {
                const nextBookNum = Number(e.target.value);
                setBookNumber(nextBookNum);
                setChapter(1);
              }}
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
            >
              {BIBLE_BOOKS.map((book) => (
                <option key={book.number} value={book.number}>
                  {book.name}
                  {book.hasTss ? '' : '（尚無台灣手語版）'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="custom-chapter"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              章（1-{selectedBook.chapters}）
            </label>
            <input
              id="custom-chapter"
              type="number"
              min={1}
              max={selectedBook.chapters}
              required
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label
              htmlFor="custom-vstart"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              起始節
            </label>
            <input
              id="custom-vstart"
              type="number"
              min={1}
              max={176}
              required
              value={verseStart}
              onChange={(e) => setVerseStart(Number(e.target.value))}
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label
              htmlFor="custom-vend"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
            >
              結束節（選填）
            </label>
            <input
              id="custom-vend"
              type="number"
              min={verseStart}
              max={176}
              value={verseEnd}
              placeholder="單節可留空"
              onChange={(e) => setVerseEnd(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
            />
          </div>
        </div>

        {/* Auto-generated JW.org dual link preview */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[var(--ink-primary)]">
              自動產生 JW 官網雙連結：{formatReference(previewRef)}
            </span>
            {tssInfo.hasTssBook ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-teal-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-teal-ink)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                繁中＋台灣手語皆可直達
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--warm-amber-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--warm-amber-ink)]">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                此卷尚未收錄台灣手語，將連至總覽頁
              </span>
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3">
            <a
              href={cmnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-blue-link)] hover:underline"
            >
              <span>開啟繁體中文精讀本複製經文</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={tssInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-teal-link)] hover:underline"
            >
              <span>檢查台灣手語頁面</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div>
          <label
            htmlFor="custom-text"
            className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
          >
            經文內容（必填）
          </label>
          <textarea
            id="custom-text"
            rows={4}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="請貼上 JW 官網《聖經新世界譯本》繁體中文經文內容"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-base leading-relaxed text-[var(--ink-primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="custom-summary"
            className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
          >
            安慰／鼓勵重點（給傳道員快速挑選用）
          </label>
          <input
            id="custom-summary"
            type="text"
            value={comfortSummary}
            onChange={(e) => setComfortSummary(e.target.value)}
            placeholder="例如：提醒我們上帝非常關心每個人的感受"
            className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="custom-lead"
            className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
          >
            給對方看的引導語（選填）
          </label>
          <input
            id="custom-lead"
            type="text"
            value={conversationLead}
            onChange={(e) => setConversationLead(e.target.value)}
            placeholder="例如：這句話帶給我很大的鼓勵，想跟您分享："
            className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)]"
          />
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
          >
            {errorMsg}
          </p>
        )}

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
            className="min-h-11 rounded-xl bg-[var(--brand-blue)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
          >
            {editingScripture ? '儲存變更' : '儲存這節經文'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
