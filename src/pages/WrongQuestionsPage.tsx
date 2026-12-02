import { useMemo, useState } from 'react';
import { CheckCircle2, PenTool, Trash2 } from 'lucide-react';
import type { Chapter, LanguageMode, PdfTarget, Question, StudyProgress } from '../types';
import { QuestionCard } from '../components/QuestionCard';

interface WrongQuestionsPageProps {
  chapters: Chapter[];
  questions: Question[];
  progress: StudyProgress;
  languageMode: LanguageMode;
  onToggleFavorite: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onRemoveWrongId: (id: string) => void;
  onStartPracticeWrong: () => void;
  onOpenPdf: (target: PdfTarget) => void;
}

export function WrongQuestionsPage({
  chapters,
  questions,
  progress,
  languageMode,
  onToggleFavorite,
  onRecordAnswer,
  onRemoveWrongId,
  onStartPracticeWrong,
  onOpenPdf,
}: WrongQuestionsPageProps) {
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');

  const wrongQuestions = useMemo(() => {
    const idSet = new Set(progress.wrongIds);
    return questions.filter(
      (q) => idSet.has(q.id) && (chapterFilter === 'all' || q.chapter === chapterFilter)
    );
  }, [questions, progress.wrongIds, chapterFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Câu hỏi đã làm sai
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tập trung ôn lại các câu hỏi bạn từng trả lời sai. Khi trả lời đúng lại, câu hỏi sẽ tự
            động được gỡ khỏi danh sách này.
          </p>
        </div>

        {progress.wrongIds.length > 0 && (
          <button
            onClick={onStartPracticeWrong}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            <PenTool className="w-4 h-4" />
            Luyện lại {progress.wrongIds.length} câu sai
          </button>
        )}
      </div>

      {/* Chapter Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setChapterFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
            chapterFilter === 'all'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Tất cả ({progress.wrongIds.length})
        </button>
        {chapters.map((ch) => {
          const cnt = questions.filter(
            (q) => q.chapter === ch.id && progress.wrongIds.includes(q.id)
          ).length;
          return (
            <button
              key={ch.id}
              onClick={() => setChapterFilter(ch.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                chapterFilter === ch.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ch.code} ({cnt})
            </button>
          );
        })}
      </div>

      {wrongQuestions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {progress.wrongIds.length === 0
              ? 'Chưa có câu hỏi sai nào!'
              : 'Không có câu sai nào trong chương này.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hãy vào mục Luyện tập hoặc Thi thử để kiểm tra kiến thức của bạn.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {wrongQuestions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              indexLabel={`#${idx + 1}`}
              isFavorite={progress.favoriteIds.includes(q.id)}
              isWrong={true}
              languageMode={languageMode}
              onToggleFavorite={onToggleFavorite}
              onRecordAnswer={onRecordAnswer}
              onOpenPdf={onOpenPdf}
              extraAction={
                <button
                  onClick={() => onRemoveWrongId(q.id)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-emerald-600 cursor-pointer"
                  title="Đánh dấu đã nắm vững (gỡ khỏi danh sách sai)"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
