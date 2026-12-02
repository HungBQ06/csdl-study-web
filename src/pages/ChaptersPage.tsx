import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Lightbulb,
  Search,
  Table2,
} from 'lucide-react';
import type { Chapter, LanguageMode, PdfTarget, Question, StudyProgress } from '../types';
import { QuestionCard } from '../components/QuestionCard';

interface ChaptersPageProps {
  chapters: Chapter[];
  questions: Question[];
  selectedChapterId: number;
  onSelectChapter: (id: number) => void;
  progress: StudyProgress;
  languageMode: LanguageMode;
  onToggleBookmarkNote: (key: string) => void;
  onToggleCompletedSection: (sectionId: string) => void;
  onToggleFavorite: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, selectedIndex?: number) => void;
  onOpenPdf: (target: PdfTarget) => void;
}

export function ChaptersPage({
  chapters,
  questions,
  selectedChapterId,
  onSelectChapter,
  progress,
  languageMode,
  onToggleBookmarkNote,
  onToggleCompletedSection,
  onToggleFavorite,
  onRecordAnswer,
  onOpenPdf,
}: ChaptersPageProps) {
  const [search, setSearch] = useState('');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const chapter = chapters.find((c) => c.id === selectedChapterId) ?? chapters[0];

  const isSectionOpen = (id: string) => openSections[id] !== false;
  const toggleSection = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !isSectionOpen(id) }));

  const query = search.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return chapter.sections.filter((sec) => {
      if (onlyBookmarked && !progress.bookmarkedNotes.includes(sec.id)) return false;
      if (!query) return true;
      const blob = [
        sec.title,
        ...sec.definitions.map((d) => `${d.term} ${d.desc}`),
        ...sec.keyPoints,
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [chapter, query, onlyBookmarked, progress.bookmarkedNotes]);

  const selfCheckQuestions = useMemo(() => {
    const chQs = questions.filter((q) => q.chapter === chapter.id && q.correctIndex >= 0);
    // Show textbook end-of-chapter MCQs first, plus a sample from other banks
    const fromGt = chQs.filter((q) => q.source.id === 'giao_trinh').slice(0, 4);
    const fromOthers = chQs.filter((q) => q.source.id !== 'giao_trinh').slice(0, 3);
    return [...fromGt, ...fromOthers];
  }, [questions, chapter.id]);

  return (
    <div className="space-y-6">
      {/* Chapter Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
        {chapters.map((ch) => {
          const active = ch.id === chapter.id;
          return (
            <button
              key={ch.id}
              onClick={() => onSelectChapter(ch.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {ch.code}: {ch.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Chapter Header & Search */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              {chapter.code} • Trang PDF {chapter.startPage}–{chapter.endPage}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{chapter.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {chapter.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() =>
                onOpenPdf({
                  title: `${chapter.pdfFile} – ${chapter.code} (Trang ${chapter.startPage})`,
                  url: chapter.pdfUrl,
                  initialPage: chapter.startPage,
                })
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Mở Giáo trình PDF ({chapter.code})
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Tìm khái niệm, định nghĩa, thuật toán trong ${chapter.code}...`}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              onlyBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Chỉ mục đã đánh dấu
          </button>
        </div>
      </div>

      {/* Collapsible Knowledge Sections */}
      <div className="space-y-3">
        {filteredSections.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            Không tìm thấy mục kiến thức nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          filteredSections.map((sec) => {
            const open = isSectionOpen(sec.id);
            const bookmarked = progress.bookmarkedNotes.includes(sec.id);
            const completed = progress.completedSections.includes(sec.id);

            return (
              <div
                key={sec.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-slate-50/70 dark:bg-slate-900/60">
                  <button
                    onClick={() => toggleSection(sec.id)}
                    className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                  >
                    {open ? (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      {sec.title}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      ({sec.pageRange})
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() =>
                        onOpenPdf({
                          title: `${chapter.pdfFile} (${sec.pageRange})`,
                          url: chapter.pdfUrl,
                          initialPage: sec.startPage,
                        })
                      }
                      className="px-2.5 py-1 rounded-md text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                      title="Mở giáo trình PDF tại mục này"
                    >
                      PDF tr.{sec.startPage}
                    </button>
                    <button
                      onClick={() => onToggleBookmarkNote(sec.id)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        bookmarked
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                          : 'text-slate-400 hover:text-amber-500'
                      }`}
                      title="Đánh dấu kiến thức quan trọng"
                    >
                      <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => onToggleCompletedSection(sec.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        completed
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 hover:text-emerald-600'
                      }`}
                      title="Đánh dấu đã học xong mục này"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {completed ? 'Đã học' : 'Đánh dấu học'}
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="p-5 space-y-4 border-t border-slate-100 dark:border-slate-800">
                    {sec.definitions.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {sec.definitions.map((def, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
                          >
                            <div className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-1">
                              {def.term}
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {def.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.keyPoints.length > 0 && (
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {sec.keyPoints.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Must Remember Box */}
      <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold text-sm">
          <Lightbulb className="w-4 h-4" />
          Nội dung cần ghi nhớ ({chapter.code})
        </div>
        <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
          {chapter.mustRemember.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="font-bold text-amber-600 dark:text-amber-400 text-xs mt-0.5">
                {idx + 1}.
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Comparison Tables */}
      {chapter.comparisons.length > 0 && (
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Table2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Bảng so sánh các khái niệm trọng tâm
          </h3>
          <div className="space-y-4">
            {chapter.comparisons.map((tbl, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 font-semibold text-sm text-slate-800 dark:text-slate-100">
                  {tbl.title}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
                        {tbl.headers.map((h, hi) => (
                          <th key={hi} className="px-4 py-2.5 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-4 py-2.5 align-top leading-relaxed ${
                                ci === 0
                                  ? 'font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Self-Check Questions */}
      {selfCheckQuestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Câu hỏi tự kiểm tra nhanh – {chapter.code}
          </h3>
          <div className="space-y-3">
            {selfCheckQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                indexLabel={`Câu ${idx + 1}`}
                isFavorite={progress.favoriteIds.includes(q.id)}
                isWrong={progress.wrongIds.includes(q.id)}
                languageMode={languageMode}
                onToggleFavorite={onToggleFavorite}
                onRecordAnswer={onRecordAnswer}
                onOpenPdf={onOpenPdf}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
