import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Share2, Download, MessageCircle, X, Loader2, Check } from 'lucide-react';
import {
  type StoryCardPayload,
  buildStoryFilename,
  buildStoryWhatsAppUrl,
  renderStoryCardCanvasBlob,
} from '../lib/storyCardGenerator';
import {
  downloadBlobFile,
  shareOrDownloadFile,
  OBJECT_URL_REVOKE_DELAY_MS,
} from '../lib/directDownload';

interface StoryShareCardButtonProps {
  payload: StoryCardPayload;
  buttonLabel?: string;
  variantStyle?: 'primary' | 'secondary' | 'compact';
  className?: string;
}

export const StoryShareCardButton: React.FC<StoryShareCardButtonProps> = ({
  payload,
  buttonLabel = 'Bagikan ke IG / WA Story',
  variantStyle = 'secondary',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isBusyAction, setIsBusyAction] = useState(false);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://ziarahnusantara.my.id';

  const waUrl = useMemo(
    () => buildStoryWhatsAppUrl(payload, origin),
    [payload.variant, payload.title, payload.subtitle, payload.excerpt, payload.sourceLabel, payload.pagePath, origin]
  );

  const filename = useMemo(
    () => buildStoryFilename(payload),
    [payload.variant, payload.title]
  );

  const payloadKey = `${payload.variant}|${payload.title}|${payload.subtitle ?? ''}|${payload.excerpt ?? ''}|${payload.sourceLabel ?? ''}|${payload.pagePath ?? ''}`;

  // Generate 9:16 PNG preview when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    let createdUrl: string | null = null;

    setIsGenerating(true);
    setErrorMsg(null);
    setFeedback(null);

    renderStoryCardCanvasBlob(payload)
      .then((generatedBlob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(generatedBlob);
        setBlob(generatedBlob);
        setPreviewUrl(createdUrl);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Gambar Story belum dapat dibuat di perangkat ini. Anda tetap bisa membagikan teks ke WhatsApp Status.');
      })
      .finally(() => {
        if (active) setIsGenerating(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        const urlToRevoke = createdUrl;
        window.setTimeout(() => {
          try {
            URL.revokeObjectURL(urlToRevoke);
          } catch {
            // Ignore revoke error
          }
        }, OBJECT_URL_REVOKE_DELAY_MS);
      }
    };
  }, [isOpen, payloadKey]);

  // Handle Escape and preserve parent body scroll lock state
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleNativeShare = async () => {
    if (!blob || isBusyAction) return;
    setIsBusyAction(true);
    try {
      const result = await shareOrDownloadFile(blob, filename, payload.title);
      setFeedback(
        result === 'shared'
          ? 'Pilih Instagram Stories atau WhatsApp Status di menu bagikan.'
          : 'Gambar PNG Story (9:16) telah tersimpan. Siap diunggah ke IG / WA Story.'
      );
    } catch {
      setErrorMsg('Gagal membuka menu bagikan. Silakan gunakan tombol Simpan PNG.');
    } finally {
      setIsBusyAction(false);
    }
  };

  const handleDownload = async () => {
    if (!blob || isBusyAction) return;
    setIsBusyAction(true);
    try {
      await downloadBlobFile(blob, filename);
      setFeedback('Gambar PNG Story (9:16) tersimpan di perangkat Anda.');
    } catch {
      setErrorMsg('Gagal menyimpan gambar. Silakan coba lagi.');
    } finally {
      setIsBusyAction(false);
    }
  };

  const buttonClasses =
    variantStyle === 'primary'
      ? 'w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-medium text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer'
      : variantStyle === 'compact'
        ? 'px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer'
        : 'w-full py-3 px-4 bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 rounded-xl font-medium text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer';

  const modalNode =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[4200] bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Bagikan Kartu Story Instagram atau WhatsApp"
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/90 max-h-[92dvh] flex flex-col overflow-hidden">
              <div className="px-5 py-4 bg-[#FAF8F5] border-b border-stone-200/80 flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                    Kartu Story 9:16
                  </div>
                  <h3 className="text-base font-serif font-semibold text-stone-900 truncate">
                    Bagikan ke Instagram / WA Story
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup jendela bagikan story"
                  className="w-10 h-10 flex items-center justify-center rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                <div className="mx-auto w-full max-w-[230px] aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 border border-stone-200 shadow-sm flex items-center justify-center">
                  {isGenerating ? (
                    <div className="flex flex-col items-center gap-2 text-slate-300 text-xs">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Menyiapkan gambar...</span>
                    </div>
                  ) : previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={`Pratinjau kartu story ${payload.title}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="px-4 text-center text-xs text-slate-300">
                      Pratinjau tidak tersedia
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p className="text-xs text-stone-700 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-center">
                    {errorMsg}
                  </p>
                )}

                {feedback && (
                  <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200/80 rounded-xl px-3 py-2 flex items-center justify-center gap-1.5 text-center">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{feedback}</span>
                  </p>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={!blob || isGenerating || isBusyAction}
                    onClick={handleNativeShare}
                    className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-xl font-medium text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" strokeWidth={1.75} />
                    <span>Bagikan ke IG / WA Story</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!blob || isGenerating || isBusyAction}
                      onClick={handleDownload}
                      className="py-2.5 px-3 bg-[#FAF8F5] hover:bg-stone-100 disabled:opacity-50 text-stone-800 border border-stone-200 rounded-xl font-medium text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Simpan PNG</span>
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 border border-stone-200 rounded-xl font-medium text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Teks WA Status</span>
                    </a>
                  </div>
                </div>

                <p className="text-[11px] text-stone-500 text-center leading-relaxed">
                  Di HP: pilih Stories / Status WhatsApp pada menu bagikan. Di PC: klik Simpan PNG lalu unggah ke Story. Data transaksi &amp; nominal tidak ditampilkan pada gambar.
                </p>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className={`${buttonClasses} ${className}`.trim()}
      >
        <Share2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
        <span>{buttonLabel}</span>
      </button>
      {modalNode}
    </>
  );
};
