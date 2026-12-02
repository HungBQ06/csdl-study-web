import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Image as ImageIcon,
  Layers,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type {
  KnowledgeUnit,
  LanguageMode,
  PdfTarget,
  Question,
  StudyProgress,
  VerificationStatus,
} from '../types';
import { QuestionCard } from '../components/QuestionCard';
import { FormattedText } from '../components/FormattedText';

interface TnoByUnitPageProps {
  units: KnowledgeUnit[];
  questions: Question[];
  progress: StudyProgress;
  languageMode: LanguageMode;
  onToggleFavorite: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onOpenPdf: (target: PdfTarget) => void;
}

const PAGE_SIZE = 15;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TnoByUnitPage({
  units,
  questions,
  progress,
  languageMode,
  onToggleFavorite,
  onRecordAnswer,
  onOpenPdf,
}: TnoByUnitPageProps) {
  const [mode, setMode] = useState<'browse' | 'practice' | 'result'>('browse');
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [verificationFilter, setVerificationFilter] = useState<VerificationStatus | 'all' | 'manual'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unanswered' | 'wrong' | 'favorite'>('all');
  const [page, setPage] = useState(1);

  // Practice runner state
  const [sessionItems, setSessionItems] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<number, number>>({});
  const [sessionChecked, setSessionChecked] = useState<Record<number, boolean>>({});
  const [showImgInPractice, setShowImgInPractice] = useState(false);

  const groupedUnits = useMemo(() => {
    const groups: { group: string; items: KnowledgeUnit[] }[] = [];
    const map = new Map<string, KnowledgeUnit[]>();
    units.forEach((u) => {
      if (!map.has(u.group)) {
        const arr: KnowledgeUnit[] = [];
        map.set(u.group, arr);
        groups.push({ group: u.group, items: arr });
      }
      map.get(u.group)!.push(u);
    });
    return groups;
  }, [units]);

  const stats = useMemo(() => {
    const answered = questions.filter((q) => progress.answered[q.id]);
    const correct = answered.filter((q) => progress.answered[q.id]?.isCorrect);
    const wrong = questions.filter((q) => progress.wrongIds.includes(q.id));
    const manual = questions.filter((q) => q.needsManualReview);
    const unverified = questions.filter((q) => q.verificationStatus === 'unverified');
    return {
      total: questions.length,
      answered: answered.length,
      correct: correct.length,
      wrong: wrong.length,
      manual: manual.length,
      unverified: unverified.length,
    };
  }, [questions, progress]);

  const selectedUnitObj = useMemo(
    () => units.find((u) => u.id === unitFilter) ?? null,
    [units, unitFilter]
  );

  const filtered = useMemo(() => {
    const qText = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (unitFilter !== 'all' && q.knowledgeUnitId !== unitFilter) return false;
      if (verificationFilter === 'manual') {
        if (!q.needsManualReview) return false;
      } else if (verificationFilter !== 'all' && q.verificationStatus !== verificationFilter) {
        return false;
      }
      if (statusFilter === 'unanswered' && progress.answered[q.id]) return false;
      if (statusFilter === 'wrong' && !progress.wrongIds.includes(q.id)) return false;
      if (statusFilter === 'favorite' && !progress.favoriteIds.includes(q.id)) return false;
      if (qText) {
        const hay = `${q.id} ${q.originalTnoId ?? ''} ${q.knowledgeUnitName ?? ''} ${q.question} ${q.options.join(' ')} ${q.topic} ${q.explanation}`.toLowerCase();
        if (!hay.includes(qText)) return false;
      }
      return true;
    });
  }, [questions, unitFilter, verificationFilter, statusFilter, search, progress]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const startPractice = (list: Question[], shuffle = false) => {
    const playable = list.filter((q) => q.correctIndex >= 0);
    if (playable.length === 0) return;
    setSessionItems(shuffle ? shuffleArray(playable) : [...playable]);
    setCurrentIdx(0);
    setSessionAnswers({});
    setSessionChecked({});
    setShowImgInPractice(false);
    setMode('practice');
  };

  const getCorrectSet = (q: Question) =>
    new Set(
      q.correctIndices && q.correctIndices.length > 0
        ? q.correctIndices
        : q.correctIndex >= 0
          ? [q.correctIndex]
          : []
    );

  // PRACTICE RUNNER
  if (mode === 'practice' && sessionItems[currentIdx]) {
    const q = sessionItems[currentIdx];
    const chosen = sessionAnswers[currentIdx];
    const isChecked = !!sessionChecked[currentIdx];
    const correctSet = getCorrectSet(q);

    const handleChoose = (optIdx: number) => {
      if (isChecked) return;
      setSessionAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
      setSessionChecked((prev) => ({ ...prev, [currentIdx]: true }));
      onRecordAnswer(q.id, correctSet.has(optIdx), optIdx);
    };

    return (
      <div className="max-w-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
              TNO – Phân loại theo đơn vị kiến thức
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Câu {currentIdx + 1} / {sessionItems.length}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {q.sourceImages && q.sourceImages.length > 0 && !q.hasDiagram && (
              <button
                onClick={() => setShowImgInPractice((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {showImgInPractice ? 'Ẩn ảnh gốc' : 'Xem ảnh gốc'}
              </button>
            )}
            <button
              onClick={() => setMode('result')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Kết thúc &amp; chấm điểm
            </button>
            <button
              onClick={() => setMode('browse')}
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Quay lại
            </button>
          </div>
        </div>

        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-violet-600 transition-all"
            style={{ width: `${((currentIdx + 1) / sessionItems.length) * 100}%` }}
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {q.knowledgeUnitName && (
              <span className="px-2 py-0.5 rounded bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 font-semibold border border-violet-200/70 dark:border-violet-900">
                {q.knowledgeUnitName}
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {q.topic}
            </span>
          </div>

          <div className="text-base font-medium text-slate-900 dark:text-white">
            <FormattedText text={q.question} />
          </div>

          {q.sourceImages && q.sourceImages.length > 0 && (q.hasDiagram || showImgInPractice) && (
            <div className="space-y-2">
              {q.sourceImages.map((src, i) => (
                <a
                  key={i}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white"
                >
                  <img
                    src={src}
                    alt={`Ảnh gốc ${q.id}`}
                    className="w-full max-h-[460px] object-contain mx-auto"
                  />
                </a>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const isCorrect = correctSet.has(idx);
              const isChosen = idx === chosen;
              let cls =
                'border-slate-200 dark:border-slate-700 hover:border-violet-400 hover:bg-slate-50 dark:hover:bg-slate-800/60';
              if (isChecked) {
                if (isCorrect) cls = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40';
                else if (isChosen) cls = 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/40';
                else cls = 'border-slate-200 dark:border-slate-800 opacity-60';
              }
              return (
                <button
                  key={idx}
                  disabled={isChecked}
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-lg border text-sm transition-colors ${
                    isChecked ? 'cursor-default' : 'cursor-pointer'
                  } ${cls}`}
                >
                  <span className="font-semibold text-xs mt-0.5 w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <FormattedText text={opt} />
                  </div>
                  {isChecked && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  {isChecked && isChosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {isChecked && q.explanation && (
            <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 text-sm text-slate-700 dark:text-slate-300 space-y-1">
              <strong className="block text-xs text-blue-800 dark:text-blue-300">Giải thích:</strong>
              <p className="whitespace-pre-line">{q.explanation}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <button
            disabled={currentIdx === 0}
            onClick={() => {
              setCurrentIdx((i) => i - 1);
              setShowImgInPractice(false);
            }}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
          >
            Câu trước
          </button>
          {currentIdx < sessionItems.length - 1 ? (
            <button
              onClick={() => {
                setCurrentIdx((i) => i + 1);
                setShowImgInPractice(false);
              }}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-violet-600 text-white hover:bg-violet-700 cursor-pointer"
            >
              Câu tiếp theo
            </button>
          ) : (
            <button
              onClick={() => setMode('result')}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Hoàn thành &amp; xem kết quả
            </button>
          )}
        </div>
      </div>
    );
  }

  // RESULT SCREEN
  if (mode === 'result') {
    const wrongItems = sessionItems.filter((q, idx) => {
      const chosen = sessionAnswers[idx];
      return chosen === undefined || !getCorrectSet(q).has(chosen);
    });
    const correctCnt = sessionItems.length - wrongItems.length;
    const pct = sessionItems.length ? Math.round((correctCnt / sessionItems.length) * 100) : 0;

    return (
      <div className="max-w-3xl space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
            Kết quả luyện tập – TNO theo đơn vị kiến thức
          </div>
          <div className="text-4xl font-bold text-slate-900 dark:text-white">{pct}%</div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Đúng <strong className="text-emerald-600">{correctCnt}</strong> • Sai / Chưa làm{' '}
            <strong className="text-rose-600">{wrongItems.length}</strong> (tổng{' '}
            {sessionItems.length} câu)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {wrongItems.length > 0 && (
              <button
                onClick={() => startPractice(wrongItems, true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Làm lại {wrongItems.length} câu sai
              </button>
            )}
            <button
              onClick={() => setMode('browse')}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Quay về danh sách đơn vị kiến thức
            </button>
          </div>
        </div>
      </div>
    );
  }

  // BROWSE & KNOWLEDGE UNIT FILTER MODE
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
            <Layers className="w-3.5 h-3.5" />
            Bộ đề độc lập • Đã lọc trùng ngữ nghĩa từ bộ TNO gốc
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
            TNO – Phân loại theo đơn vị kiến thức
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tổng cộng <strong>{stats.total}</strong> câu hỏi duy nhất chia thành{' '}
            <strong>{units.length}</strong> đơn vị kiến thức cụ thể • Đã làm{' '}
            <strong>{stats.answered}</strong> • Đúng <strong>{stats.correct}</strong> • Sai{' '}
            <strong>{stats.wrong}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => startPractice(filtered, false)}
            disabled={filtered.filter((q) => q.correctIndex >= 0).length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Luyện nhóm đang chọn ({filtered.filter((q) => q.correctIndex >= 0).length} câu)
          </button>
          <button
            onClick={() => startPractice(filtered, true)}
            disabled={filtered.filter((q) => q.correctIndex >= 0).length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Trộn luyện tập
          </button>
        </div>
      </div>

      {/* Knowledge Unit Selector grouped by Domain */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Chọn đơn vị kiến thức để ôn tập chuyên sâu:
          </span>
          <button
            onClick={() => {
              setUnitFilter('all');
              setPage(1);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
              unitFilter === 'all'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Tất cả ({questions.length} câu)
          </button>
        </div>

        <div className="space-y-3">
          {groupedUnits.map((grp) => (
            <div key={grp.group} className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {grp.group}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((u) => {
                  const active = unitFilter === u.id;
                  const doneInUnit = questions.filter(
                    (q) => q.knowledgeUnitId === u.id && progress.answered[q.id]
                  ).length;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        setUnitFilter(u.id);
                        setPage(1);
                      }}
                      title={u.description}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      {u.name}{' '}
                      <span className={active ? 'text-violet-100' : 'text-slate-400'}>
                        ({doneInUnit > 0 ? `${doneInUnit}/` : ''}
                        {u.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedUnitObj && (
          <div className="p-3 rounded-lg bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200/70 dark:border-violet-900 text-xs text-violet-950 dark:text-violet-200">
            <strong>{selectedUnitObj.name}:</strong> {selectedUnitObj.description}
          </div>
        )}
      </div>

      {/* Search & Secondary Filters */}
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
            placeholder="Tìm câu hỏi, thuật toán, lược đồ hoặc đơn vị kiến thức..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={verificationFilter}
              onChange={(e) => {
                setVerificationFilter(e.target.value as typeof verificationFilter);
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
            >
              <option value="all">Mọi trạng thái xác minh</option>
              <option value="verified">Đã xác minh</option>
              <option value="conflict">Có mâu thuẫn / Khác đáp án ảnh</option>
              <option value="needs_review">Cần xem xét</option>
              <option value="unverified">Chưa đủ căn cứ ({stats.unverified})</option>
              <option value="manual">Cần kiểm tra thủ công ({stats.manual})</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-slate-700 dark:text-slate-200"
            >
              <option value="all">Mọi trạng thái học</option>
              <option value="unanswered">Chưa làm</option>
              <option value="wrong">Đã làm sai ({stats.wrong})</option>
              <option value="favorite">Đã đánh dấu</option>
            </select>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            Hiển thị <strong className="text-slate-800 dark:text-slate-200">{filtered.length}</strong>{' '}
            / {questions.length} câu
          </span>
        </div>
      </div>

      {/* Question List */}
      {pageItems.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500">
          Không có câu hỏi nào phù hợp với điều kiện lọc hiện tại.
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
