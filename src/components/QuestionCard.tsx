import { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Eye,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Languages,
  RotateCcw,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import type {
  ExplanationSource,
  LanguageMode,
  PdfTarget,
  Question,
  VerificationStatus,
} from '../types';
import { FormattedText } from './FormattedText';

const EXPLANATION_SOURCE_META: Record<ExplanationSource, { label: string; cls: string }> = {
  direct: {
    label: 'Trực tiếp từ giáo trình',
    cls: 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  },
  inferred: {
    label: 'Suy luận từ giáo trình',
    cls: 'bg-indigo-100/80 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
  },
  external: {
    label: 'Kiến thức bổ sung ngoài tài liệu',
    cls: 'bg-amber-100/80 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  },
  no_basis: {
    label: 'Chưa đủ căn cứ',
    cls: 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
};

const VERIFICATION_META: Record<
  VerificationStatus,
  { label: string; cls: string; Icon: typeof ShieldCheck }
> = {
  verified: {
    label: 'Đã xác minh',
    cls: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/70 dark:border-teal-900',
    Icon: ShieldCheck,
  },
  needs_review: {
    label: 'Cần xem xét',
    cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800',
    Icon: AlertTriangle,
  },
  conflict: {
    label: 'Có mâu thuẫn / Lỗi đề',
    cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300/70 dark:border-rose-800',
    Icon: AlertTriangle,
  },
  unverified: {
    label: 'Chưa đủ căn cứ',
    cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    Icon: HelpCircle,
  },
};

interface QuestionCardProps {
  question: Question;
  indexLabel?: string;
  isFavorite: boolean;
  isWrong: boolean;
  languageMode: LanguageMode;
  onToggleFavorite: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onOpenPdf: (target: PdfTarget) => void;
  extraAction?: React.ReactNode;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function QuestionCard({
  question,
  indexLabel,
  isFavorite,
  isWrong,
  languageMode,
  onToggleFavorite,
  onRecordAnswer,
  onOpenPdf,
  extraAction,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showEnglishOverride, setShowEnglishOverride] = useState(false);
  const [showSourceImage, setShowSourceImage] = useState(false);

  const showEnglish = question.isEnglish && (languageMode === 'bilingual' || showEnglishOverride);

  const correctSet = new Set(
    question.correctIndices && question.correctIndices.length > 0
      ? question.correctIndices
      : question.correctIndex >= 0
        ? [question.correctIndex]
        : []
  );

  const handleSelectOption = (idx: number) => {
    if (revealed) return;
    setSelected(idx);
    setRevealed(true);
    if (correctSet.size > 0) {
      onRecordAnswer(question.id, correctSet.has(idx), idx);
    }
  };

  const handleReset = () => {
    setSelected(null);
    setRevealed(false);
  };

  const hasDiffFromOriginalKey =
    question.originalCorrectIndices &&
    question.originalCorrectIndices.length > 0 &&
    question.correctIndex >= 0 &&
    (question.originalCorrectIndices.length !== correctSet.size ||
      question.originalCorrectIndices.some((i) => !correctSet.has(i)));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-2xs">
      {/* Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {indexLabel && (
            <span className="font-semibold text-slate-700 dark:text-slate-200 mr-1">
              {indexLabel}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
            {question.chapter > 0 ? `Chương ${question.chapter}` : 'Chưa xác định chương'}
          </span>
          {question.knowledgeUnitName && (
            <span className="px-2 py-0.5 rounded-md font-medium bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200/70 dark:border-violet-900">
              {question.knowledgeUnitName}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {question.topic}
          </span>
          <span className="px-2 py-0.5 rounded-md font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-900">
            {question.source.name}
          </span>
          {question.isEnglish && (
            <span className="px-2 py-0.5 rounded-md font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-900">
              Song ngữ EN–VI
            </span>
          )}
          {(() => {
            const meta = VERIFICATION_META[question.verificationStatus];
            const VIcon = meta.Icon;
            return (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium ${meta.cls}`}
              >
                <VIcon className="w-3 h-3" />
                {meta.label}
              </span>
            );
          })()}
          {question.correctIndices && question.correctIndices.length > 1 && (
            <span className="px-2 py-0.5 rounded-md font-medium bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/70 dark:border-purple-900">
              Nhiều đáp án đúng ({question.correctIndices.length})
            </span>
          )}
          {question.needsManualReview && (
            <span className="px-2 py-0.5 rounded-md font-medium bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900">
              Cần kiểm tra thủ công
            </span>
          )}
          {isWrong && (
            <span className="px-2 py-0.5 rounded-md font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              Đã làm sai
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {question.isEnglish && languageMode === 'vi' && (
            <button
              onClick={() => setShowEnglishOverride((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                showEnglishOverride
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
              }`}
              title="Xem nội dung tiếng Anh gốc"
            >
              <Languages className="w-3.5 h-3.5" />
              {showEnglishOverride ? 'Ẩn bản tiếng Anh' : 'Xem bản tiếng Anh'}
            </button>
          )}
          {extraAction}
          <button
            onClick={() => onToggleFavorite(question.id)}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isFavorite
                ? 'border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-800 dark:bg-amber-950/50'
                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
            }`}
            title={isFavorite ? 'Bỏ đánh dấu ôn tập' : 'Đánh dấu cần ôn tập'}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Question Prompt (Vietnamese) */}
      <div className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
        <FormattedText text={question.question} />
      </div>

      {/* Inline diagram / source image(s) when question relies on visual figure or user toggles */}
      {question.sourceImages &&
        question.sourceImages.length > 0 &&
        (question.hasDiagram || showSourceImage) && (
          <div className="space-y-2">
            {question.sourceImages.map((src, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white"
              >
                <a href={src} target="_blank" rel="noreferrer" title="Nhấn để mở ảnh gốc kích thước đầy đủ">
                  <img
                    src={src}
                    alt={`Ảnh nguồn câu ${question.id}`}
                    className="w-full max-h-[460px] object-contain mx-auto"
                    loading="lazy"
                  />
                </a>
              </div>
            ))}
          </div>
        )}

      {/* Original English Prompt (when bilingual or toggled) */}
      {showEnglish && question.originalQuestion && (
        <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-900/60 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
            Bản gốc tiếng Anh (Original)
          </div>
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <FormattedText text={question.originalQuestion} />
          </div>
        </div>
      )}

      {/* Options */}
      <div className="space-y-2">
        {question.options.map((opt, idx) => {
          const isCorrectOpt = correctSet.has(idx);
          const isSelected = idx === selected;
          let stateClass =
            'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/60';
          if (revealed) {
            if (isCorrectOpt) {
              stateClass =
                'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
            } else if (isSelected && !isCorrectOpt) {
              stateClass =
                'border-rose-400 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
            } else {
              stateClass = 'border-slate-200 dark:border-slate-800 opacity-65';
            }
          }

          const origOpt =
            showEnglish && question.originalOptions ? question.originalOptions[idx] : undefined;

          return (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              disabled={revealed}
              className={`w-full text-left flex items-start gap-3 px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                revealed ? 'cursor-default' : 'cursor-pointer'
              } ${stateClass}`}
            >
              <span className="font-semibold text-xs mt-0.5 w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                {OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <div className="flex-1 min-w-0 space-y-1">
                <FormattedText text={opt} />
                {origOpt && origOpt.trim() !== opt.trim() && (
                  <div className="text-xs text-indigo-700/80 dark:text-indigo-300/80 italic">
                    EN: {origOpt}
                  </div>
                )}
              </div>
              {revealed && isCorrectOpt && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              {revealed && isSelected && !isCorrectOpt && (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation & Theory Basis after reveal */}
      {revealed && (question.explanation || question.theoryBasis) && (
        <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/70 text-sm space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
              <BookMarked className="w-3.5 h-3.5" />
              Giải thích đáp án
            </div>
            {question.explanationSource && (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${EXPLANATION_SOURCE_META[question.explanationSource].cls}`}
              >
                {EXPLANATION_SOURCE_META[question.explanationSource].label}
              </span>
            )}
          </div>
          {question.explanation && (
            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {question.explanation}
            </p>
          )}
          {question.theoryBasis && (
            <p className="text-xs text-blue-900/80 dark:text-blue-200/80 pt-1 border-t border-blue-200/50 dark:border-blue-800/50">
              <strong>Cơ sở lý thuyết:</strong> {question.theoryBasis}
            </p>
          )}
        </div>
      )}

      {/* Textbook Reference after reveal */}
      {revealed &&
        (question.reference ? (
          <div
            className={`p-3.5 rounded-lg border text-sm space-y-1.5 ${
              question.reference.isSupplementary
                ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                : 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <FileText className="w-3.5 h-3.5" />
                Dẫn chứng giáo trình: {question.reference.label} • Trang PDF {question.reference.page}
              </div>
              <button
                onClick={() =>
                  onOpenPdf({
                    title: `${question.reference!.file} (Trang ${question.reference!.page})`,
                    url: question.reference!.pdfUrl,
                    initialPage: question.reference!.page,
                  })
                }
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
              >
                Mở đúng trang PDF →
              </button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &ldquo;{question.reference.excerpt.trim()}&rdquo;
            </p>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
            Chưa tìm thấy dẫn chứng phù hợp trong tài liệu.
          </div>
        ))}

      {/* Audit / Defect / Suggested Fix Note after reveal */}
      {revealed &&
        (question.auditNote ||
          question.suggestedFix ||
          hasDiffFromOriginalKey ||
          question.correctIndex < 0) && (
          <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              Ghi chú rà soát & kiểm chứng đề gốc
            </div>
            {question.correctIndex < 0 && (
              <p className="font-semibold text-rose-700 dark:text-rose-400">
                Trạng thái: Chưa đủ căn cứ xác minh đáp án từ tài liệu hiện có.
              </p>
            )}
            {question.auditNote && (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {question.auditNote}
              </p>
            )}
            {hasDiffFromOriginalKey && question.originalCorrectIndices && (
              <p className="text-slate-600 dark:text-slate-400">
                Đáp án đánh dấu trong đề gốc:{' '}
                <strong>
                  {question.originalCorrectIndices
                    .map((i) => `${OPTION_LETTERS[i] ?? i + 1}`)
                    .join(', ')}
                </strong>{' '}
                → Đáp án sau khi kiểm chứng:{' '}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {Array.from(correctSet)
                    .map((i) => `${OPTION_LETTERS[i] ?? i + 1}`)
                    .join(', ')}
                </strong>
              </p>
            )}
            {question.suggestedFix && (
              <p className="text-slate-700 dark:text-slate-300 pt-1 border-t border-amber-200/60 dark:border-amber-800/50">
                <strong>Đề xuất chỉnh sửa (giữ nguyên đề gốc):</strong> {question.suggestedFix}
              </p>
            )}
          </div>
        )}

      {/* Footer Actions & Source Citation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        {question.source.pdfUrl ? (
          <button
            onClick={() =>
              onOpenPdf({
                title: `${question.source.file} (Trang ${question.source.page})`,
                url: question.source.pdfUrl,
                initialPage: question.source.page,
              })
            }
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            title="Mở PDF gốc tại đúng trang chứa câu hỏi"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[360px]">
              Nguồn: {question.source.file} • Trang {question.source.page} (Câu{' '}
              {question.source.originalNumber})
            </span>
          </button>
        ) : (
          <button
            onClick={() => setShowSourceImage((v) => !v)}
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            title="Hiện / ẩn ảnh chụp gốc để đối chiếu"
          >
            <ImageIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[360px]">
              {showSourceImage ? 'Ẩn ảnh gốc' : 'Xem ảnh gốc'}: {question.source.file} (Câu{' '}
              {question.source.originalNumber})
            </span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {!revealed ? (
            <button
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Xem đáp án
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại câu này
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
