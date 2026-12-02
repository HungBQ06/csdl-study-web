import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Info,
  Languages,
  Pause,
  Play,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  Chapter,
  ExamAttempt,
  LanguageMode,
  PdfTarget,
  Question,
  StudyProgress,
} from '../types';
import { FormattedText } from '../components/FormattedText';

const EXAM_DRAFT_KEY = 'csdl_ptit_active_exam_v1';

interface ExamItem {
  question: Question;
  displayOptions: string[];
  displayOriginalOptions?: string[];
  correctDisplayIndices: number[];
}

interface ExamDraft {
  items: ExamItem[];
  currentIdx: number;
  answers: Record<number, number>;
  flagged: Record<number, boolean>;
  remainingSec: number;
  minutes: number;
  selectedChapters: number[];
  updatedAt: string;
}

function loadExamDraft(): ExamDraft | null {
  try {
    const raw = localStorage.getItem(EXAM_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamDraft;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0 || parsed.remainingSec <= 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function clearExamDraft() {
  try {
    localStorage.removeItem(EXAM_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface ExamPageProps {
  chapters: Chapter[];
  questions: Question[];
  progress: StudyProgress;
  languageMode: LanguageMode;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onAddExamAttempt: (attempt: ExamAttempt) => void;
  onOpenPdf: (target: PdfTarget) => void;
}

export function ExamPage({
  chapters,
  questions,
  progress,
  languageMode,
  onRecordAnswer,
  onAddExamAttempt,
  onOpenPdf,
}: ExamPageProps) {
  const allChapterIds = useMemo(() => chapters.map((c) => c.id), [chapters]);
  const [selectedChapters, setSelectedChapters] = useState<number[]>(() => chapters.map((c) => c.id));
  const [questionCount, setQuestionCount] = useState(40);
  const [minutes, setMinutes] = useState(30);

  const [phase, setPhase] = useState<'setup' | 'taking' | 'result'>('setup');
  const [items, setItems] = useState<ExamItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [lastAttempt, setLastAttempt] = useState<ExamAttempt | null>(null);
  const [showEnInExam, setShowEnInExam] = useState(false);
  const [savedDraft, setSavedDraft] = useState<ExamDraft | null>(() => loadExamDraft());

  const submittedRef = useRef(false);

  useEffect(() => {
    if (phase === 'taking' && items.length > 0 && remainingSec > 0) {
      const draft: ExamDraft = {
        items,
        currentIdx,
        answers,
        flagged,
        remainingSec,
        minutes,
        selectedChapters,
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(EXAM_DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // Ignore
      }
      setSavedDraft(draft);
    }
  }, [phase, items, currentIdx, answers, flagged, remainingSec, minutes, selectedChapters]);

  const resumeDraft = () => {
    if (!savedDraft) return;
    submittedRef.current = false;
    setItems(savedDraft.items);
    setCurrentIdx(Math.min(savedDraft.currentIdx, savedDraft.items.length - 1));
    setAnswers(savedDraft.answers || {});
    setFlagged(savedDraft.flagged || {});
    setRemainingSec(savedDraft.remainingSec);
    setMinutes(savedDraft.minutes);
    setSelectedChapters(savedDraft.selectedChapters);
    setPhase('taking');
  };

  const discardDraft = () => {
    clearExamDraft();
    setSavedDraft(null);
  };

  const pool = useMemo(
    () =>
      questions.filter(
        (q) => q.correctIndex >= 0 && selectedChapters.includes(q.chapter)
      ),
    [questions, selectedChapters]
  );

  const toggleChapter = (id: number) => {
    setSelectedChapters((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id].sort((a, b) => a - b)
    );
  };

  const startExam = () => {
    const chosen = shuffle(pool).slice(0, Math.min(questionCount, pool.length));
    const built: ExamItem[] = chosen.map((q) => {
      const cset = new Set(
        q.correctIndices && q.correctIndices.length > 0 ? q.correctIndices : [q.correctIndex]
      );
      if (q.options.length < 2) {
        return {
          question: q,
          displayOptions: q.options,
          displayOriginalOptions: q.originalOptions,
          correctDisplayIndices: Array.from(cset),
        };
      }
      const indexed = q.options.map((text, idx) => ({
        text,
        origText: q.originalOptions ? q.originalOptions[idx] : undefined,
        ok: cset.has(idx),
      }));
      const mixed = shuffle(indexed);
      return {
        question: q,
        displayOptions: mixed.map((m) => m.text),
        displayOriginalOptions: q.originalOptions ? mixed.map((m) => m.origText ?? '') : undefined,
        correctDisplayIndices: mixed.map((m, i) => (m.ok ? i : -1)).filter((i) => i >= 0),
      };
    });
    submittedRef.current = false;
    setItems(built);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setRemainingSec(minutes * 60);
    setShowEnInExam(false);
    setPhase('taking');
  };

  const submitExam = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    let correctCount = 0;
    const chapMap: Record<number, { correct: number; total: number }> = {};

    items.forEach((it, idx) => {
      const ch = it.question.chapter;
      if (!chapMap[ch]) chapMap[ch] = { correct: 0, total: 0 };
      chapMap[ch].total += 1;
      const sel = answers[idx];
      const ok = sel !== undefined && it.correctDisplayIndices.includes(sel);
      if (ok) {
        correctCount += 1;
        chapMap[ch].correct += 1;
      }
      if (sel !== undefined) {
        onRecordAnswer(it.question.id, ok, sel);
      }
    });

    const totalSec = minutes * 60;
    const attempt: ExamAttempt = {
      id: `EX-${Date.now()}`,
      date: new Date().toISOString(),
      chapters: [...selectedChapters],
      totalQuestions: items.length,
      correctCount,
      score10: items.length ? +((correctCount / items.length) * 10).toFixed(2) : 0,
      durationSeconds: totalSec,
      timeUsedSeconds: Math.max(0, totalSec - remainingSec),
      byChapter: Object.entries(chapMap)
        .map(([ch, stat]) => ({ chapter: Number(ch), ...stat }))
        .sort((a, b) => a.chapter - b.chapter),
    };

    clearExamDraft();
    setSavedDraft(null);
    onAddExamAttempt(attempt);
    setLastAttempt(attempt);
    setPhase('result');
  };

  useEffect(() => {
    if (phase !== 'taking') return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'taking' && remainingSec === 0 && items.length > 0 && !submittedRef.current) {
      submitExam();
    }
  });

  // SETUP SCREEN
  if (phase === 'setup') {
    const draftAnswered = savedDraft ? Object.keys(savedDraft.answers || {}).length : 0;
    return (
      <div className="max-w-3xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Thi thử Cơ sở dữ liệu
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tạo đề ngẫu nhiên có đồng hồ đếm ngược, không hiện đáp án trong lúc làm, chấm điểm và
            phân tích chi tiết theo từng chương sau khi nộp bài.
          </p>
        </div>

        {savedDraft && (
          <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-blue-950 dark:text-blue-100">
                Bạn đang có đề thi thử làm dở
              </div>
              <p className="text-xs text-blue-800 dark:text-blue-300">
                Đã làm <strong>{draftAnswered}/{savedDraft.items.length}</strong> câu • Thời gian
                còn lại: <strong>{formatTime(savedDraft.remainingSec)}</strong>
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

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Đề thi thử được sinh ngẫu nhiên từ các câu hỏi đã xác minh trong ngân hàng đề CSDL để
            bạn tự đánh giá năng lực trước kỳ thi.
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Phạm vi chương thi thử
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
                const active = selectedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChapter(ch.id)}
                    className={`px-3.5 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ch.code}: {ch.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Số lượng câu hỏi
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              >
                <option value={20}>20 câu</option>
                <option value={30}>30 câu</option>
                <option value={40}>40 câu</option>
                <option value={50}>50 câu</option>
                <option value={60}>60 câu</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Thời gian làm bài
              </label>
              <select
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              >
                <option value={15}>15 phút</option>
                <option value={30}>30 phút</option>
                <option value={45}>45 phút</option>
                <option value={60}>60 phút</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Ngân hàng khả dụng: <strong>{pool.length}</strong> câu
            </span>
            <button
              disabled={pool.length === 0}
              onClick={startExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Bắt đầu thi thử
            </button>
          </div>
        </div>

        {progress.examHistory.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Lịch sử thi thử ({progress.examHistory.length} lần)
            </h3>
            <div className="space-y-2">
              {progress.examHistory.slice(0, 6).map((ex) => (
                <div
                  key={ex.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                >
                  <span className="text-slate-500">{new Date(ex.date).toLocaleString('vi-VN')}</span>
                  <span className="text-slate-700 dark:text-slate-200">
                    Chương {ex.chapters.join(', ')} • {ex.correctCount}/{ex.totalQuestions} đúng
                  </span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {ex.score10.toFixed(1)} / 10
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // TAKING EXAM SCREEN
  if (phase === 'taking' && items[currentIdx]) {
    const item = items[currentIdx];
    const q = item.question;
    const answeredCount = Object.keys(answers).length;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const lowTime = remainingSec <= 120;
    const showEnglish = q.isEnglish && (languageMode === 'bilingual' || showEnInExam);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Câu {currentIdx + 1} / {items.length}
            </span>
            <div className="flex items-center gap-2">
              {q.isEnglish && languageMode === 'vi' && (
                <button
                  onClick={() => setShowEnInExam((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5" />
                  {showEnInExam ? 'Ẩn EN' : 'Xem EN'}
                </button>
              )}
              <button
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  flagged[currentIdx]
                    ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentIdx] ? 'Đã đánh dấu' : 'Đánh dấu'}
              </button>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                  lowTime
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTime(remainingSec)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Chương {q.chapter} • {q.topic} • {q.source.name}
            </div>
            <div className="text-base font-medium text-slate-900 dark:text-white">
              <FormattedText text={q.question} />
            </div>
            {showEnglish && q.originalQuestion && (
              <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-900/60 text-sm text-slate-700 dark:text-slate-300">
                <FormattedText text={q.originalQuestion} />
              </div>
            )}
            <div className="space-y-2.5">
              {item.displayOptions.map((opt, idx) => {
                const selected = answers[currentIdx] === idx;
                const origOpt =
                  showEnglish && item.displayOriginalOptions
                    ? item.displayOriginalOptions[idx]
                    : undefined;
                return (
                  <button
                    key={idx}
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))}
                    className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className={`font-semibold text-xs mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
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
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
            >
              Câu trước
            </button>
            <button
              disabled={currentIdx >= items.length - 1}
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
            >
              Câu tiếp theo
            </button>
          </div>
        </div>

        {/* Question Navigator Grid */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4 sticky top-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Bảng điều hướng câu hỏi
            </span>
            <span className="text-slate-500">
              Đã làm: {answeredCount}/{items.length}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
            {items.map((_, idx) => {
              const isCur = idx === currentIdx;
              const isAns = answers[idx] !== undefined;
              const isFlag = !!flagged[idx];
              let cls =
                'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent';
              if (isFlag) {
                cls =
                  'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-400';
              } else if (isAns) {
                cls = 'bg-blue-600 text-white border-blue-600';
              }
              if (isCur) {
                cls += ' ring-2 ring-blue-400 ring-offset-1 dark:ring-offset-slate-900';
              }
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 rounded-md text-xs font-semibold border transition-all cursor-pointer ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <button
              onClick={() => {
                const unanswered = items.length - answeredCount;
                const msg =
                  unanswered > 0
                    ? `Còn ${unanswered} câu chưa trả lời. Bạn có chắc muốn nộp bài ngay?`
                    : 'Xác nhận nộp bài và chấm điểm?';
                if (window.confirm(msg)) submitExam();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Nộp bài &amp; chấm điểm
            </button>
            <button
              onClick={() => setPhase('setup')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              Tạm dừng &amp; lưu đề
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RESULT & REVIEW SCREEN
  return (
    <div className="max-w-4xl space-y-6">
      {lastAttempt && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                Kết quả bài thi thử
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {lastAttempt.score10.toFixed(1)}{' '}
                <span className="text-lg font-normal text-slate-400">/ 10 điểm</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Đúng <strong className="text-emerald-600">{lastAttempt.correctCount}</strong> /{' '}
                {lastAttempt.totalQuestions} câu • Thời gian làm:{' '}
                {formatTime(lastAttempt.timeUsedSeconds)}
              </p>
            </div>
            <button
              onClick={() => setPhase('setup')}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Tạo đề thi thử mới
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Thống kê kết quả theo chương
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {lastAttempt.byChapter.map((stat) => {
                const pct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div
                    key={stat.chapter}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>Chương {stat.chapter}</span>
                      <span className={pct >= 70 ? 'text-emerald-600' : 'text-rose-600'}>
                        {stat.correct}/{stat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Full Answer Review */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Xem lại toàn bộ câu hỏi và đáp án ({items.length} câu)
        </h3>
        {items.map((it, idx) => {
          const chosen = answers[idx];
          const ok = chosen !== undefined && it.correctDisplayIndices.includes(chosen);
          const letters = ['A', 'B', 'C', 'D', 'E'];
          return (
            <div
              key={it.question.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-3 ${
                ok
                  ? 'border-emerald-200 dark:border-emerald-900/60'
                  : 'border-rose-200 dark:border-rose-900/60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  <span className="font-bold mr-1.5">Câu {idx + 1}.</span>
                  <FormattedText text={it.question.question} />
                </div>
                {ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                {it.displayOptions.map((opt, oi) => {
                  const isCorrectOpt = it.correctDisplayIndices.includes(oi);
                  const isChosenOpt = oi === chosen;
                  let rowCls = 'text-slate-600 dark:text-slate-400';
                  if (isCorrectOpt)
                    rowCls =
                      'font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-md';
                  else if (isChosenOpt)
                    rowCls =
                      'font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1.5 rounded-md';
                  return (
                    <div key={oi} className={rowCls}>
                      {letters[oi] ?? oi + 1}. {opt}
                      {isChosenOpt && !isCorrectOpt && ' (Bạn chọn)'}
                      {isCorrectOpt && ' (Đáp án đúng)'}
                    </div>
                  );
                })}
              </div>

              {it.question.explanation && (
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg whitespace-pre-line">
                  <strong>Giải thích:</strong> {it.question.explanation}
                </div>
              )}

              {it.question.reference ? (
                <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Dẫn chứng: {it.question.reference.label} • Trang PDF {it.question.reference.page}
                    </span>
                    <button
                      onClick={() =>
                        onOpenPdf({
                          title: `${it.question.reference!.file} (Trang ${it.question.reference!.page})`,
                          url: it.question.reference!.pdfUrl,
                          initialPage: it.question.reference!.page,
                        })
                      }
                      className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                    >
                      Mở đúng trang PDF →
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    &ldquo;{it.question.reference.excerpt.trim()}&rdquo;
                  </p>
                </div>
              ) : (
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  Chưa tìm thấy dẫn chứng phù hợp trong tài liệu.
                </div>
              )}

              <button
                onClick={() =>
                  onOpenPdf({
                    title: `${it.question.source.file} (Trang ${it.question.source.page})`,
                    url: it.question.source.pdfUrl,
                    initialPage: it.question.source.page,
                  })
                }
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-blue-600 cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                Chương {it.question.chapter} • Nguồn đề: {it.question.source.file} (Tr.{' '}
                {it.question.source.page})
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
