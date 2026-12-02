import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PdfTarget } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfViewerModalProps {
  target: PdfTarget | null;
  onClose: () => void;
}

export function PdfViewerModal({ target, onClose }: PdfViewerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageInput, setPageInput] = useState('1');

  useEffect(() => {
    if (!target) {
      setPdfDoc(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    const startPage = Math.max(1, target.initialPage ?? 1);
    setPageNum(startPage);
    setPageInput(String(startPage));

    const loadingTask = pdfjsLib.getDocument({ url: target.url });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        const clamped = Math.min(startPage, doc.numPages);
        setPageNum(clamped);
        setPageInput(String(clamped));
        setLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(`Không thể tải file PDF (${err?.message || 'Lỗi không xác định'}).`);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      loadingTask.destroy();
    };
  }, [target]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    pdfDoc.getPage(pageNum).then((page) => {
      if (cancelled || !canvasRef.current) return;
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderTask = page.render({ canvasContext: ctx, viewport, canvas });
      renderTask.promise.catch(() => {
        // Cancelled render is expected on rapid page change
      });
    });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNum, scale]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goToPage(pageNum + 1);
      if (e.key === 'ArrowLeft') goToPage(pageNum - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!target) return null;

  const goToPage = (p: number) => {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, p));
    setPageNum(clamped);
    setPageInput(String(clamped));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-3 sm:p-6">
      <div className="flex flex-col w-full max-w-5xl h-[92vh] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
              {target.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1">
              <button
                onClick={() => goToPage(pageNum - 1)}
                disabled={pageNum <= 1}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                title="Trang trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseInt(pageInput, 10);
                  if (!Number.isNaN(parsed)) goToPage(parsed);
                }}
                className="flex items-center gap-1 text-xs"
              >
                <input
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-10 text-center bg-transparent border border-slate-200 dark:border-slate-600 rounded px-1 py-0.5 text-slate-800 dark:text-slate-100"
                />
                <span className="text-slate-500 dark:text-slate-400">/ {numPages || '…'}</span>
              </form>
              <button
                onClick={() => goToPage(pageNum + 1)}
                disabled={pageNum >= numPages}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                title="Trang sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1">
              <button
                onClick={() => setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs w-11 text-center text-slate-600 dark:text-slate-300">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={() => setScale((s) => Math.min(2.5, +(s + 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <a
              href={`${target.url}#page=${pageNum}`}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              title="Mở PDF ở tab mới"
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              title="Đóng (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas Container */}
        <div className="flex-1 overflow-auto bg-slate-200/80 dark:bg-slate-950 flex justify-center p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
              <span className="text-sm">Đang tải tài liệu PDF…</span>
            </div>
          ) : error ? (
            <div className="max-w-md my-auto p-6 bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-900 text-center space-y-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              <a
                href={target.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
              >
                Mở trực tiếp bằng trình duyệt <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="my-auto shadow-lg bg-white rounded-sm overflow-hidden">
              <canvas ref={canvasRef} className="block" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
