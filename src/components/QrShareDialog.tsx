import { useEffect, useId, useState } from 'react';
import QRCode from 'qrcode';
import { BookOpen, Check, Copy, ExternalLink, HandMetal, X } from 'lucide-react';
import { useNativeDialog } from '../hooks/useNativeDialog';

export interface QrLinkItem {
  id: 'cmn-hant' | 'tss';
  label: string;
  description: string;
  url: string;
  badgeText?: string;
}

interface QrShareDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  links: QrLinkItem[];
  initialTab?: 'cmn-hant' | 'tss';
  onClose: () => void;
}

export function QrShareDialog({
  open,
  title,
  subtitle,
  links,
  initialTab,
  onClose,
}: QrShareDialogProps) {
  const titleId = useId();
  const dialogRef = useNativeDialog(open, onClose, true);
  const [activeId, setActiveId] = useState<'cmn-hant' | 'tss'>(
    initialTab ?? links[0]?.id ?? 'tss',
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveId(initialTab ?? links[0]?.id ?? 'tss');
      setCopied(false);
    }
  }, [open, initialTab, links]);

  const activeLink = links.find((l) => l.id === activeId) ?? links[0];
  const safeActiveUrl =
    activeLink?.url && activeLink.url.startsWith('https://')
      ? activeLink.url
      : '';

  useEffect(() => {
    if (!open || !safeActiveUrl) return;
    let cancelled = false;
    QRCode.toDataURL(safeActiveUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#1B2430',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [open, safeActiveUrl]);

  const handleCopy = async () => {
    if (!safeActiveUrl) return;
    try {
      await navigator.clipboard.writeText(safeActiveUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  return (
    <dialog ref={dialogRef} className="app-dialog" aria-labelledby={titleId}>
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <h1 id={titleId} className="text-lg font-bold text-[var(--ink-primary)]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
          aria-label="關閉 QR Code 視窗"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto px-5 py-5">
        {links.length > 1 && (
          <div
            role="tablist"
            aria-label="選擇要分享的 JW 官網版本"
            className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-subtle)] p-1"
          >
            {links.map((item) => {
              const selected = item.id === activeLink?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveId(item.id);
                    setCopied(false);
                  }}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    selected
                      ? item.id === 'tss'
                        ? 'bg-[var(--brand-teal)] text-white'
                        : 'bg-[var(--brand-blue)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.id === 'tss' ? (
                    <HandMetal className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {activeLink && (
          <div className="flex flex-col items-center text-center">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`${activeLink.label} QR Code`}
                  width={232}
                  height={232}
                  className="block h-[232px] w-[232px]"
                />
              ) : (
                <div className="flex h-[232px] w-[232px] items-center justify-center text-sm text-[#475464]">
                  正在產生 QR Code...
                </div>
              )}
            </div>

            <p className="mt-4 text-sm font-medium text-[var(--ink-primary)]">
              請對方用手機相機掃描，即可開啟 JW 官網
            </p>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {activeLink.description}
            </p>
            {activeLink.badgeText && (
              <p className="mt-2 rounded-lg bg-[var(--warm-amber-soft)] px-3 py-1.5 text-xs font-medium text-[var(--warm-amber-ink)]">
                {activeLink.badgeText}
              </p>
            )}

            <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
                    <span>已複製連結</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>複製網址</span>
                  </>
                )}
              </button>
              <a
                href={safeActiveUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white no-underline ${
                  activeLink.id === 'tss'
                    ? 'bg-[var(--brand-teal)] hover:bg-[var(--brand-teal-hover)]'
                    : 'bg-[var(--brand-blue)] hover:bg-[var(--brand-blue-hover)]'
                }`}
              >
                <span>直接開啟</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
