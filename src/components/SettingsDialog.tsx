import { useEffect, useId, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_GREETING_MESSAGE } from '../data/searchPrompts';
import { useNativeDialog } from '../hooks/useNativeDialog';
import { JW_CMN_HANT_BIBLE_INDEX, JW_TSS_BIBLE_INDEX } from '../utils/jwLinks';
import type { ThemeMode } from '../types/ministry';

interface SettingsDialogProps {
  open: boolean;
  greetingMessage: string;
  theme: ThemeMode;
  customCount: number;
  onUpdateGreeting: (msg: string) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onExportJson: () => string;
  onImportJson: (text: string) => boolean;
  onResetAll: () => void;
  onClose: () => void;
}

export function SettingsDialog({
  open,
  greetingMessage,
  theme,
  customCount,
  onUpdateGreeting,
  onSetTheme,
  onExportJson,
  onImportJson,
  onResetAll,
  onClose,
}: SettingsDialogProps) {
  const titleId = useId();
  const dialogRef = useNativeDialog(open, onClose, true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draftGreeting, setDraftGreeting] = useState(greetingMessage);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setDraftGreeting(greetingMessage);
      setStatusMessage('');
      setConfirmReset(false);
    }
  }, [open, greetingMessage]);

  const handleSaveGreeting = () => {
    onUpdateGreeting(draftGreeting);
    setStatusMessage('已更新破冰問候語。');
  };

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jw-deaf-ministry-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('已下載本機備份檔（JSON）。');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const ok = onImportJson(content);
      setStatusMessage(
        ok ? '已成功還原收藏與自訂內容。' : '檔案格式不正確，無法匯入。',
      );
    } catch {
      setStatusMessage('讀取備份檔案時發生錯誤。');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <dialog ref={dialogRef} className="app-dialog" aria-labelledby={titleId}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <h1 id={titleId} className="text-lg font-bold text-[var(--ink-primary)]">
          設定與本機備份
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
          aria-label="關閉設定視窗"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
        {/* Theme selection */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-[var(--ink-primary)]">
            顯示主題（戶外／夜間護眼）
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold ${
                theme === 'light'
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--brand-blue-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>日間柔和紙感</span>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold ${
                theme === 'dark'
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--brand-blue-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>夜間高對比</span>
            </button>
          </div>
        </section>

        {/* Greeting customization */}
        <section>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="settings-greeting"
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              給對方看的破冰開場白
            </label>
            <button
              type="button"
              onClick={() => setDraftGreeting(DEFAULT_GREETING_MESSAGE)}
              className="text-xs font-medium text-[var(--brand-blue)] hover:underline"
            >
              還原預設句
            </button>
          </div>
          <textarea
            id="settings-greeting"
            rows={3}
            value={draftGreeting}
            onChange={(e) => setDraftGreeting(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm leading-relaxed text-[var(--ink-primary)]"
          />
          <button
            type="button"
            onClick={handleSaveGreeting}
            className="mt-2 min-h-10 rounded-xl bg-[var(--brand-blue)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-blue-hover)]"
          >
            儲存開場白
          </button>
        </section>

        {/* Local backup */}
        <section className="border-t border-[var(--border-subtle)] pt-4">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            本機資料備份與還原
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            您的收藏清單、{customCount} 筆自訂經文與尋訪溝通句皆儲存在此裝置瀏覽器中。換手機前可先匯出備份檔。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>匯出備份</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>匯入還原</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="選擇備份 JSON 檔案"
            />
          </div>
        </section>

        {/* Official JW.org links */}
        <section className="rounded-xl bg-[var(--bg-subtle)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            官方資料來源
          </h2>
          <p className="mt-1">
            所有內建聖經經文皆以 JW.ORG 官網《聖經新世界譯本》為準，並對應繁體中文精讀本與台灣手語（TSS）雙來源：
          </p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            <a
              href={JW_CMN_HANT_BIBLE_INDEX}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-blue-link)] hover:underline"
            >
              <span>JW.ORG 繁體中文精讀本聖經卷目</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={JW_TSS_BIBLE_INDEX}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-teal-link)] hover:underline"
            >
              <span>JW.ORG 台灣手語（TSS）聖經卷目</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Reset */}
        <section className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[var(--danger)] hover:underline"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>重設所有自訂資料</span>
            </button>
          ) : (
            <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--danger-soft)] p-3">
              <span className="text-xs font-semibold text-[var(--danger)]">
                確定清除自訂經文並恢復預設值？
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    setStatusMessage('已恢復所有預設設定。');
                  }}
                  className="min-h-9 rounded-lg bg-[var(--danger)] px-3 text-xs font-semibold text-white"
                >
                  確定重設
                </button>
              </div>
            </div>
          )}
        </section>

        {statusMessage && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[var(--brand-teal-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--brand-teal-ink)]"
          >
            {statusMessage}
          </p>
        )}
      </div>
    </dialog>
  );
}
