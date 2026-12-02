import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  Chapter,
  LanguageMode,
  PdfTarget,
  Question,
  QuestionSourceId,
  StudyProgress,
} from '../types';
import { FormattedText } from '../components/FormattedText';

const PRACTICE_DRAFT_KEY = 'csdl_ptit_active_practice_v1';

interface SessionItem {
  question: Question;
  displayOptions: string[];
  displayOriginalOptions?: string[];
  correctDisplayIndices: number[];
}

interface PracticeDraft {
  items: SessionItem[];
  currentIdx: number;
  answers: Record<number, number>;
  checkedMap: Record<number, boolean>;
  updatedAt: string;
}

function loadPracticeDraft(): PracticeDraft | null {
  try {
    const raw = localStorage.getItem(PRACTICE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PracticeDraft;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function clearPracticeDraft() {
  try {
    localStorage.removeItem(PRACTICE_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCorrectSet(q: Question): Set<number> {
  if (q.correctIndices && q.correctIndices.length > 0) return new Set(q.correctIndices);
  if (q.correctIndex >= 0) return new Set([q.correctIndex]);
  return new Set();
}

function buildSessionItems(list: Question[], shuffleQs: boolean, shuffleOpts: boolean): SessionItem[] {
  const ordered = shuffleQs ? shuffleArray(list) : [...list];
  return ordered.map((q) => {
    const correctSet = getCorrectSet(q);
    if (!shuffleOpts || q.options.length < 2) {
      return {
        question: q,
        displayOptions: q.options,
        displayOriginalOptions: q.originalOptions,
        correctDisplayIndices: Array.from(correctSet),
      };
    }
    const indexed = q.options.map((text, idx) => ({
      text,
      origText: q.originalOptions ? q.originalOptions[idx] : undefined,
      isCorrect: correctSet.has(idx),
    }));
    const mixed = shuffleArray(indexed);
    return {
      question: q,
      displayOptions: mixed.map((m) => m.text),
      displayOriginalOptions: q.originalOptions ? mixed.map((m) => m.origText ?? '') : undefined,
      correctDisplayIndices: mixed
        .map((m, i) => (m.isCorrect ? i : -1))
        .filter((i) => i >= 0),
    };
  });
}

interface PracticePageProps {
  chapters: Chapter[];
  questions: Question[];
  progress: StudyProgress;
  languageMode: LanguageMode;
  autoStartWrong?: boolean;
  onConsumeAutoStartWrong?: () => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onOpenPdf: (target: PdfTarget) => void;
}

export function PracticePage({
  chapters,
  questions,
  progress,
  languageMode,
  autoStartWrong,
  onConsumeAutoStartWrong,
  onRecordAnswer,
  onOpenPdf,
}: PracticePageProps) {
  const allChapterIds = useMemo(() => chapters.map((c) => c.id), [chapters]);
  const [practiceMode, setPracticeMode] = useState<'by_chapter' | 'by_source' | 'all'>('by_chapter');
  const [selectedSource, setSelectedSource] = useState<QuestionSourceId>('0trac');
  const [selectedChapters, setSelectedChapters] = useState<number[]>(() => chapters.map((c) => c.id));
  const [poolMode, setPoolMode] = useState<'all' | 'wrong' | 'favorite'>('all');
  const [count, setCount] = useState<number>(20);
  const [shuffleQs, setShuffleQs] = useState(true);
  const [shuffleOpts, setShuffleOpts] = useState(true);

  const [phase, setPhase] = useState<'config' | 'running' | 'result'>('config');
  const [items, setItems] = useState<SessionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [showEnInSession, setShowEnInSession] = useState(false);
  const [savedDraft, setSavedDraft] = useState<PracticeDraft | null>(() => loadPracticeDraft());

  useEffect(() => {
    if (phase === 'running' && items.length > 0) {
      const draft: PracticeDraft = {
        items,
        currentIdx,
        answers,
        checkedMap,
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(PRACTICE_DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // Ignore
      }
      setSavedDraft(draft);
    }
  }, [phase, items, currentIdx, answers, checkedMap]);

  const resumeDraft = () => {
    if (!savedDraft) return;
    setItems(savedDraft.items);
    setCurrentIdx(Math.min(savedDraft.currentIdx, savedDraft.items.length - 1));
    setAnswers(savedDraft.answers || {});
    setCheckedMap(savedDraft.checkedMap || {});
    setPhase('running');
  };

  const discardDraft = () => {
    clearPracticeDraft();
    setSavedDraft(null);
  };

  const candidatePool = useMemo(() => {
    return questions.filter((q) => {
      if (q.correctIndex < 0) return false;
      if (practiceMode === 'by_source') {
        if (q.source.id !== selectedSource) return false;
      } else if (practiceMode === 'by_chapter') {
        if (!selectedChapters.includes(q.chapter)) return false;
      }
      if (poolMode === 'wrong' && !progress.wrongIds.includes(q.id)) return false;
      if (poolMode === 'favorite' && !progress.favoriteIds.includes(q.id)) return false;
      return true;
    });
  }, [questions, practiceMode, selectedSource, selectedChapters, poolMode, progress.wrongIds, progress.favoriteIds]);

  const startSession = (sourceList: Question[], preserveOrder = false) => {
    const useShuffleQ = preserveOrder ? false : shuffleQs;
    const useShuffleOpt = preserveOrder ? false : shuffleOpts;
    const limit = preserveOrder ? sourceList.length : Math.min(count, sourceList.length);
    const sliced = useShuffleQ
      ? shuffleArray(sourceList).slice(0, limit)
      : sourceList.slice(0, limit);
    const built = buildSessionItems(sliced, false, useShuffleOpt);
    setItems(built);
    setCurrentIdx(0);
    setAnswers({});
    setCheckedMap({});
    setShowEnInSession(false);
    setPhase('running');
  };

  useEffect(() => {
    if (autoStartWrong) {
      const wrongList = questions.filter(
        (q) => q.correctIndex >= 0 && progress.wrongIds.includes(q.id)
      );
      if (wrongList.length > 0) {
        const built = buildSessionItems(wrongList, true, true);
        setItems(built);
        setCurrentIdx(0);
        setAnswers({});
        setCheckedMap({});
        setPhase('running');
      }
      onConsumeAutoStartWrong?.();
    }
  }, [autoStartWrong, questions, progress.wrongIds, onConsumeAutoStartWrong]);

  const toggleChapter = (id: number) => {
    setSelectedChapters((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id].sort((a, b) => a - b)
    );
  };

  const handleChooseOption = (optIdx: number) => {
    if (checkedMap[currentIdx]) return;
    const item = items[currentIdx];
    const isCorrect = item.correctDisplayIndices.includes(optIdx);
    setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
    setCheckedMap((prev) => ({ ...prev, [currentIdx]: true }));
    onRecordAnswer(item.question.id, isCorrect, optIdx);
  };

  const handleFinish = () => {
    clearPracticeDraft();
    setSavedDraft(null);
    setPhase('result');
  };

  const wrongItemsInSession = items.filter((item, idx) => {
    const chosen = answers[idx];
    return chosen === undefined || !item.correctDisplayIndices.includes(chosen);
  });

  const correctCountInSession = items.length - wrongItemsInSession.length;

  const handleRetryWrong = () => {
    const retryList = wrongItemsInSession.map((it) => it.question);
    const built = buildSessionItems(retryList, true, shuffleOpts);
    setItems(built);
    setCurrentIdx(0);
    setAnswers({});
    setCheckedMap({});
    setPhase('running');
  };

  // CONFIG SCREEN
  if (phase === 'config') {
    const draftAnswered = savedDraft ? Object.keys(savedDraft.answers || {}).length : 0;
    return (
      <div className="max-w-3xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Luyện tập
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Luyện tập theo chương, theo nguyên bộ đề gốc (giữ nguyên thứ tự), hoặc trộn toàn môn.
            Xem đáp án, giải thích và dẫn chứng giáo trình ngay sau mỗi câu.
          </p>
        </div>

        {savedDraft && (
          <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-blue-950 dark:text-blue-100">
                Bạn đang có bài luyện tập làm dở
              </div>
              <p className="text-xs text-blue-800 dark:text-blue-300">
                Đã làm <strong>{draftAnswered}/{savedDraft.items.length}</strong> câu • Đang ở câu{' '}
                <strong>{savedDraft.currentIdx + 1}</strong> • Lưu lúc{' '}
                {new Date(savedDraft.updatedAt).toLocaleTimeString('vi-VN')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resumeDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Làm tiếp ngay
              </button>
              <button
                onClick={discardDraft}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hủy
              </button>
            </div>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { id: 'by_chapter', label: 'Luyện theo chương', desc: 'Chọn 1 hoặc nhiều chương (1–7)' },
            { id: 'by_source', label: 'Luyện theo bộ đề gốc', desc: 'Giữ nguyên thứ tự câu hỏi của đề' },
            { id: 'all', label: 'Luyện tập toàn môn', desc: 'Trộn câu hỏi từ tất cả các đề' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setPracticeMode(m.id as typeof practiceMode)}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                practiceMode === m.id
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900 dark:text-white">{m.label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</div>
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          {practiceMode === 'by_chapter' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Chọn chương ôn tập
                </label>
                <button
                  onClick={() =>
                    setSelectedChapters(
                      selectedChapters.length === allChapterIds.length ? [] : allChapterIds
                    )
                  }
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {selectedChapters.length === allChapterIds.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {chapters.map((ch) => {
                  const checked = selectedChapters.includes(ch.id);
                  const cnt = questions.filter((q) => q.chapter === ch.id && q.correctIndex >= 0).length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleChapter(ch.id)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        checked
                          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-medium truncate">
                        {ch.code}: {ch.shortTitle}
                      </span>
                      <span className="text-slate-400 shrink-0 ml-2">{cnt} câu</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {practiceMode === 'by_source' && (
            <div className="space-y-2.5">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Chọn bộ đề gốc (làm theo đúng thứ tự câu 1 → hết)
              </label>
              <div className="space-y-2">
                {(
                  [
                    { id: '0trac', label: 'Đề 250 câu trắc nghiệm CSDL (0trac nghiem csdl.pdf)' },
                    { id: '240_cau', label: 'Đề 240 câu lý thuyết CSDL – Song ngữ EN–VI (240_cau_li_thuyet.pdf)' },
                    { id: 'giao_trinh', label: '81 câu trắc nghiệm cuối 7 chương Giáo trình PTIT (Giáo trình.pdf)' },
                  ] as { id: QuestionSourceId; label: string }[]
                ).map((s) => {
                  const cnt = questions.filter((q) => q.source.id === s.id && q.correctIndex >= 0).length;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSource(s.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        selectedSource === s.id
                          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span>{s.label}</span>
                      <span className="text-slate-500 shrink-0 ml-2">{cnt} câu hợp lệ</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {practiceMode !== 'by_source' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Số lượng câu hỏi
                  </label>
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                  >
                    <option value={10}>10 câu</option>
                    <option value={20}>20 câu</option>
                    <option value={30}>30 câu</option>
                    <option value={50}>50 câu</option>
                    <option value={100}>100 câu</option>
                    <option value={9999}>Tất cả câu phù hợp</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nguồn câu luyện
                  </label>
                  <select
                    value={poolMode}
                    onChange={(e) => setPoolMode(e.target.value as typeof poolMode)}
                    className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                  >
                    <option value="all">Toàn bộ câu trong phạm vi</option>
                    <option value="wrong">Chỉ câu đã làm sai ({progress.wrongIds.length})</option>
                    <option value="favorite">Chỉ câu đã đánh dấu ({progress.favoriteIds.length})</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1 text-sm text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shuffleQs}
                    onChange={(e) => setShuffleQs(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <Shuffle className="w-3.5 h-3.5 text-slate-400" />
                  Xáo trộn thứ tự câu hỏi
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shuffleOpts}
                    onChange={(e) => setShuffleOpts(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  Xáo trộn thứ tự phương án
                </label>
              </div>
            </>
          )}

          {/* Start button */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Tìm thấy <strong>{candidatePool.length}</strong> câu hỏi có đáp án xác minh
            </span>
            <button
              disabled={candidatePool.length === 0}
              onClick={() => startSession(candidatePool, practiceMode === 'by_source')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Bắt đầu luyện tập
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RUNNING SCREEN
  if (phase === 'running' && items[currentIdx]) {
    const item = items[currentIdx];
    const q = item.question;
    const chosen = answers[currentIdx];
    const isChecked = !!checkedMap[currentIdx];
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const showEnglish = q.isEnglish && (languageMode === 'bilingual' || showEnInSession);

    return (
      <div className="max-w-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              Chế độ luyện tập
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Câu {currentIdx + 1} / {items.length}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {q.isEnglish && languageMode === 'vi' && (
              <button
                onClick={() => setShowEnInSession((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 bg-indigo-50/50 dark:bg-indigo-950/40 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                {showEnInSession ? 'Ẩn bản EN' : 'Xem bản EN'}
              </button>
            )}
            <button
              onClick={() => setPhase('config')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              Tạm dừng
            </button>
            <button
              onClick={handleFinish}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Kết thúc
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${((currentIdx + 1) / items.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-medium">
              Chương {q.chapter}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {q.topic}
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium">
              {q.source.name} • Câu {q.source.originalNumber}
            </span>
          </div>

          <div className="text-base font-medium text-slate-900 dark:text-white">
            <FormattedText text={q.question} />
          </div>

          {showEnglish && q.originalQuestion && (
            <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-900/60 text-sm text-slate-700 dark:text-slate-300 space-y-1">
              <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                Original English
              </div>
              <FormattedText text={q.originalQuestion} />
            </div>
          )}

          <div className="space-y-2.5">
            {item.displayOptions.map((opt, idx) => {
              const isCorrect = item.correctDisplayIndices.includes(idx);
              const isChosen = idx === chosen;
              let cls =
                'border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/60';
              if (isChecked) {
                if (isCorrect) {
                  cls = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40';
                } else if (isChosen) {
                  cls = 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/40';
                } else {
                  cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                }
              }
              const origOpt =
                showEnglish && item.displayOriginalOptions
                  ? item.displayOriginalOptions[idx]
                  : undefined;

              return (
                <button
                  key={idx}
                  disabled={isChecked}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-lg border text-sm transition-colors ${
                    isChecked ? 'cursor-default' : 'cursor-pointer'
                  } ${cls}`}
                >
                  <span className="font-semibold text-xs mt-0.5 w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {letters[idx] ?? idx + 1}
                  </span>
                  <div className="flex-1 min-w-0 space-y-1">
                    <FormattedText text={opt} />
                    {origOpt && origOpt.trim() !== opt.trim() && (
                      <div className="text-xs text-indigo-700/80 dark:text-indigo-300/80 italic">
                        EN: {origOpt}
                      </div>
                    )}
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

          {isChecked && (
            <div className="space-y-3 pt-2">
              {q.explanation && (
                <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 text-sm text-slate-700 dark:text-slate-300 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-xs text-blue-800 dark:text-blue-300">
                      Giải thích:
                    </strong>
                    {q.explanationSource && (
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {q.explanationSource === 'direct'
                          ? 'Trực tiếp từ giáo trình'
                          : q.explanationSource === 'inferred'
                            ? 'Suy luận từ giáo trình'
                            : q.explanationSource === 'external'
                              ? 'Kiến thức bổ sung ngoài tài liệu'
                              : 'Chưa đủ căn cứ'}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-line">{q.explanation}</p>
                  {q.theoryBasis && (
                    <p className="text-xs text-blue-900/80 dark:text-blue-200/80 pt-1">
                      <strong>Cơ sở lý thuyết:</strong> {q.theoryBasis}
                    </p>
                  )}
                </div>
              )}

              {q.reference ? (
                <div className="p-3.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      <FileText className="w-3.5 h-3.5" />
                      Dẫn chứng: {q.reference.label} • Trang PDF {q.reference.page}
                    </span>
                    <button
                      onClick={() =>
                        onOpenPdf({
                          title: `${q.reference!.file} (Trang ${q.reference!.page})`,
                          url: q.reference!.pdfUrl,
                          initialPage: q.reference!.page,
                        })
                      }
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                    >
                      Mở đúng trang PDF →
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                    &ldquo;{q.reference.excerpt.trim()}&rdquo;
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  Chưa tìm thấy dẫn chứng phù hợp trong tài liệu.
                </div>
              )}

              {q.auditNote && (
                <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60 text-xs text-slate-700 dark:text-slate-300">
                  <strong className="text-amber-800 dark:text-amber-300">Ghi chú rà soát: </strong>
                  {q.auditNote}
                </div>
              )}

              <button
                onClick={() =>
                  onOpenPdf({
                    title: `${q.source.file} (Trang ${q.source.page})`,
                    url: q.source.pdfUrl,
                    initialPage: q.source.page,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Nguồn đề: {q.source.file} • Trang {q.source.page} (Câu {q.source.originalNumber})
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
          >
            Câu trước
          </button>
          {currentIdx < items.length - 1 ? (
            <button
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Câu tiếp theo
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Hoàn thành luyện tập
            </button>
          )}
        </div>
      </div>
    );
  }

  // RESULT SCREEN
  const pct = items.length ? Math.round((correctCountInSession / items.length) * 100) : 0;
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
          Kết quả luyện tập
        </div>
        <div className="text-4xl font-bold text-slate-900 dark:text-white">{pct}%</div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Đúng <strong className="text-emerald-600">{correctCountInSession}</strong> câu • Sai /
          Chưa làm <strong className="text-rose-600">{wrongItemsInSession.length}</strong> câu (tổng{' '}
          {items.length} câu)
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {wrongItemsInSession.length > 0 && (
            <button
              onClick={handleRetryWrong}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Làm lại {wrongItemsInSession.length} câu sai
            </button>
          )}
          <button
            onClick={() => setPhase('config')}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            Chọn bộ luyện tập mới
          </button>
        </div>
      </div>

      {wrongItemsInSession.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Danh sách câu cần xem lại ({wrongItemsInSession.length})
          </h3>
          {wrongItemsInSession.map((it, idx) => (
            <div
              key={it.question.id}
              className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-xl p-4 space-y-2 text-sm"
            >
              <div className="font-medium text-slate-900 dark:text-white">
                {idx + 1}. {it.question.question}
              </div>
              <div className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                Đáp án đúng:{' '}
                {it.correctDisplayIndices.map((i) => it.displayOptions[i]).join(' | ')}
              </div>
              {it.question.explanation && (
                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {it.question.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
