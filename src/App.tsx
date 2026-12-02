import { useState } from 'react';
import { Database, Menu, X } from 'lucide-react';
import chaptersRaw from './data/chapters.json';
import questionsRaw from './data/questions.json';
import tnoQuestionsRaw from './data/tno_questions.json';
import tnoByUnitQuestionsRaw from './data/tno_by_unit_questions.json';
import tnoKnowledgeUnitsRaw from './data/tno_knowledge_units.json';
import type { Chapter, KnowledgeUnit, NavTab, PdfTarget, Question } from './types';
import { useStudyProgress } from './hooks/useStudyProgress';
import { Sidebar } from './components/Sidebar';
import { PdfViewerModal } from './components/PdfViewerModal';
import { DashboardPage } from './pages/DashboardPage';
import { ChaptersPage } from './pages/ChaptersPage';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { TnoPage } from './pages/TnoPage';
import { TnoByUnitPage } from './pages/TnoByUnitPage';
import { PracticePage } from './pages/PracticePage';
import { ExamPage } from './pages/ExamPage';
import { WrongQuestionsPage } from './pages/WrongQuestionsPage';

const chapters = chaptersRaw as Chapter[];
const questions = questionsRaw as Question[];
const tnoQuestions = tnoQuestionsRaw as Question[];
const tnoByUnitQuestions = tnoByUnitQuestionsRaw as Question[];
const tnoKnowledgeUnits = tnoKnowledgeUnitsRaw as KnowledgeUnit[];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [pdfTarget, setPdfTarget] = useState<PdfTarget | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [autoStartWrongPractice, setAutoStartWrongPractice] = useState(false);

  const {
    progress,
    recordAnswer,
    removeWrongId,
    toggleFavorite,
    toggleBookmarkNote,
    toggleCompletedSection,
    addExamAttempt,
    toggleDarkMode,
    setLanguageMode,
    resetProgress,
  } = useStudyProgress();

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenChapter = (chapterId: number) => {
    setSelectedChapterId(chapterId);
    handleSelectTab('chapters');
  };

  const handleStartPracticeWrong = () => {
    setAutoStartWrongPractice(true);
    handleSelectTab('practice');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <Database className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">CSDL – PTIT</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Mở menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="relative z-10">
            <Sidebar
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              wrongCount={progress.wrongIds.length}
              totalQuestions={questions.length}
              tnoCount={tnoQuestions.length}
              tnoUnitCount={tnoByUnitQuestions.length}
              darkMode={progress.darkMode}
              languageMode={progress.languageMode}
              onToggleDarkMode={toggleDarkMode}
              onSetLanguageMode={setLanguageMode}
              onResetProgress={resetProgress}
            />
          </div>
          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          wrongCount={progress.wrongIds.length}
          totalQuestions={questions.length}
          tnoCount={tnoQuestions.length}
          tnoUnitCount={tnoByUnitQuestions.length}
          darkMode={progress.darkMode}
          languageMode={progress.languageMode}
          onToggleDarkMode={toggleDarkMode}
          onSetLanguageMode={setLanguageMode}
          onResetProgress={resetProgress}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 lg:py-8 max-w-6xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <DashboardPage
            chapters={chapters}
            questions={questions}
            progress={progress}
            onNavigate={handleSelectTab}
            onOpenChapter={handleOpenChapter}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'chapters' && (
          <ChaptersPage
            chapters={chapters}
            questions={questions}
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
            progress={progress}
            languageMode={progress.languageMode}
            onToggleBookmarkNote={toggleBookmarkNote}
            onToggleCompletedSection={toggleCompletedSection}
            onToggleFavorite={toggleFavorite}
            onRecordAnswer={recordAnswer}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'bank' && (
          <QuestionBankPage
            chapters={chapters}
            questions={questions}
            progress={progress}
            languageMode={progress.languageMode}
            onSetLanguageMode={setLanguageMode}
            onToggleFavorite={toggleFavorite}
            onRecordAnswer={recordAnswer}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'tno' && (
          <TnoPage
            chapters={chapters}
            questions={tnoQuestions}
            progress={progress}
            languageMode={progress.languageMode}
            onToggleFavorite={toggleFavorite}
            onRecordAnswer={recordAnswer}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'tno_unit' && (
          <TnoByUnitPage
            units={tnoKnowledgeUnits}
            questions={tnoByUnitQuestions}
            progress={progress}
            languageMode={progress.languageMode}
            onToggleFavorite={toggleFavorite}
            onRecordAnswer={recordAnswer}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'practice' && (
          <PracticePage
            chapters={chapters}
            questions={questions}
            progress={progress}
            languageMode={progress.languageMode}
            autoStartWrong={autoStartWrongPractice}
            onConsumeAutoStartWrong={() => setAutoStartWrongPractice(false)}
            onRecordAnswer={recordAnswer}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'exam' && (
          <ExamPage
            chapters={chapters}
            questions={questions}
            progress={progress}
            languageMode={progress.languageMode}
            onRecordAnswer={recordAnswer}
            onAddExamAttempt={addExamAttempt}
            onOpenPdf={setPdfTarget}
          />
        )}

        {activeTab === 'wrong' && (
          <WrongQuestionsPage
            chapters={chapters}
            questions={questions}
            progress={progress}
            languageMode={progress.languageMode}
            onToggleFavorite={toggleFavorite}
            onRecordAnswer={recordAnswer}
            onRemoveWrongId={removeWrongId}
            onStartPracticeWrong={handleStartPracticeWrong}
            onOpenPdf={setPdfTarget}
          />
        )}
      </main>

      {/* PDF.js Viewer Modal */}
      <PdfViewerModal target={pdfTarget} onClose={() => setPdfTarget(null)} />
    </div>
  );
}

export default App;
