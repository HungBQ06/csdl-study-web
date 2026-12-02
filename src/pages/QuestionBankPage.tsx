import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Languages, Search } from 'lucide-react';
import type {
  Chapter,
  LanguageMode,
  PdfTarget,
  Question,
  QuestionSourceId,
  StudyProgress,
  VerificationStatus,
} from '../types';
import { QuestionCard } from '../components/QuestionCard';

interface QuestionBankPageProps {
  chapters: Chapter[];
  questions: Question[];
  progress: StudyProgress;
  languageMode: LanguageMode;
  onSetLanguageMode: (mode: LanguageMode) => void;
  onToggleFavorite: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onOpenPdf: (target: PdfTarget) => void;
}

const PAGE_SIZE = 15;

export function QuestionBankPage({
  chapters,
  questions,
  progress,
  languageMode,
  onSetLanguageMode,
  onToggleFavorite,
  onRecordAnswer,
  onOpenPdf,
}: QuestionBankPageProps) {
  const [search, setSearch] = useState('');
  const [sourceId, setSourceId] = useState<QuestionSourceId | 'all'>('all');
  const [chapter, setChapter] = useState<number | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'en' | 'vi'>('all');
  const [verification, setVerification] = useState<VerificationStatus | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'favorite' | 'wrong' | 'unanswered'>('all');
  const [page, setPage] = useState(1);

  const counts = useMemo(
    () => ({
      s0trac: questions.filter((q) => q.source.id === '0trac').length,
      s240: questions.filter((q) => q.source.id === '240_cau').length,
      sGt: questions.filter((q) => q.source.id === 'giao_trinh').length,
      verified: questions.filter((q) => q.verificationStatus === 'verified').length,
      conflict: questions.filter((q) => q.verificationStatus === 'conflict').length,
      needsReview: questions.filter((q) => q.verificationStatus === 'needs_review').length,
      unverified: questions.filter((q) => q.verificationStatus === 'unverified').length,
    }),
    [questions]
  );

  const topics = useMemo(() => {
    const set = new Set<string>();
    questions.forEach((q) => {
      if ((chapter === 'all' || q.chapter === chapter) && (sourceId === 'all' || q.source.id === sourceId)) {
        set.add(q.topic);
      }
    });
    return Array.from(set).sort();
  }, [questions, chapter, sourceId]);

  const filtered = useMemo(() => {
    const qText = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (sourceId !== 'all' && q.source.id !== sourceId) return false;
      if (chapter !== 'all' && q.chapter !== chapter) return false;
      if (topic !== 'all' && q.topic !== topic) return false;
      if (langFilter === 'en' && !q.isEnglish) return false;
      if (langFilter === 'vi' && q.isEnglish) return false;
      if (verification !== 'all' && q.verificationStatus !== verification) return false;
      if (status === 'favorite' && !progress.favoriteIds.includes(q.id)) return false;
      if (status === 'wrong' && !progress.wrongIds.includes(q.id)) return false;
      if (status === 'unanswered' && progress.answered[q.id]) return false;
      if (qText) {
        const hay = [
          q.id,
          q.question,
          q.options.join(' '),
          q.originalQuestion ?? '',
          (q.originalOptions ?? []).join(' '),
          q.topic,
          q.explanation,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(qText)) return false;
      }
      return true;
    });
  }, [questions, sourceId, chapter, topic, langFilter, verification, status, search, progress]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setSearch('');
    setSourceId('all');
    setChapter('all');
    setTopic('all');
    setLangFilter('all');
    setVerification('all');
    setStatus('all');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Ngân hàng câu hỏi ({questions.length} câu)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Bảo toàn 100% câu hỏi từ 3 bộ đề gốc. Đáp án ẩn mặc định — chọn phương án hoặc nhấn
            &ldquo;Xem đáp án&rdquo; để xem giải thích &amp; đối chiếu PDF gốc.
          </p>
        </div>
        <button
          onClick={() => onSetLanguageMode(languageMode === 'vi' ? 'bilingual' : 'vi')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            languageMode === 'bilingual'
              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
          }`}
        >
          <Languages className="w-4 h-4" />
          {languageMode === 'bilingual' ? 'Chế độ: Song ngữ Anh–Việt' : 'Chế độ: Tiếng Việt'}
        </button>
      </div>

      {/* Filter Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm kiếm tiếng Việt hoặc tiếng Anh (VD: BCNF, SELECT, bao đóng, JOIN, ACID, Primary Key)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
          <select
            value={sourceId}
            onChange={(e) => {
              setSourceId(e.target.value as QuestionSourceId | 'all');
              setTopic('all');
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Tất cả bộ đề ({questions.length})</option>
            <option value="0trac">250 câu trắc nghiệm CSDL ({counts.s0trac})</option>
            <option value="240_cau">240 câu lý thuyết EN–VI ({counts.s240})</option>
            <option value="giao_trinh">Trắc nghiệm Giáo trình ({counts.sGt})</option>
          </select>

          <select
            value={chapter}
            onChange={(e) => {
              const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
              setChapter(val);
              setTopic('all');
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Tất cả chương (1–{chapters.length})</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.code}: {ch.shortTitle}
              </option>
            ))}
          </select>

          <select
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Tất cả chủ đề</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={langFilter}
            onChange={(e) => {
              setLangFilter(e.target.value as 'all' | 'en' | 'vi');
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Mọi ngôn ngữ gốc</option>
            <option value="vi">Đề gốc Tiếng Việt</option>
            <option value="en">Đề gốc Tiếng Anh (Song ngữ)</option>
          </select>

          <select
            value={verification}
            onChange={(e) => {
              setVerification(e.target.value as VerificationStatus | 'all');
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Mọi trạng thái xác minh</option>
            <option value="verified">Đã xác minh ({counts.verified})</option>
            <option value="conflict">Có mâu thuẫn / Lỗi đề ({counts.conflict})</option>
            <option value="needs_review">Cần xem xét ({counts.needsReview})</option>
            <option value="unverified">Chưa đủ căn cứ ({counts.unverified})</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as typeof status);
              setPage(1);
            }}
            className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Mọi trạng thái học</option>
            <option value="unanswered">Chưa làm</option>
            <option value="favorite">Đã đánh dấu ({progress.favoriteIds.length})</option>
            <option value="wrong">Đã làm sai ({progress.wrongIds.length})</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Hiển thị <strong className="text-slate-800 dark:text-slate-200">{filtered.length}</strong>{' '}
            / {questions.length} câu hỏi
          </span>
          {(search ||
            sourceId !== 'all' ||
            chapter !== 'all' ||
            topic !== 'all' ||
            langFilter !== 'all' ||
            verification !== 'all' ||
            status !== 'all') && (
            <button
              onClick={resetFilters}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Question List */}
      {pageItems.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500">
          Không có câu hỏi nào phù hợp với điều kiện lọc.
        </div>
      ) : (
        <div className="space-y-3.5">
          {pageItems.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              indexLabel={`#${(safePage - 1) * PAGE_SIZE + idx + 1}`}
              isFavorite={progress.favoriteIds.includes(q.id)}
              isWrong={progress.wrongIds.includes(q.id)}
              languageMode={languageMode}
              onToggleFavorite={onToggleFavorite}
              onRecordAnswer={onRecordAnswer}
              onOpenPdf={onOpenPdf}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Trang trước
          </button>
          <span className="text-xs text-slate-600 dark:text-slate-300 px-2">
            Trang <strong>{safePage}</strong> / {totalPages}
          </span>
          <button
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
          >
            Trang sau
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
