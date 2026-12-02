export type NavTab = 'dashboard' | 'chapters' | 'bank' | 'tno' | 'tno_unit' | 'practice' | 'exam' | 'wrong';

export interface KnowledgeUnit {
  id: string;
  name: string;
  group: string;
  description: string;
  count: number;
}

export type QuestionType = 'mcq' | 'true_false';
export type QuestionSourceId = '0trac' | '240_cau' | 'giao_trinh' | 'tno';
export type VerificationStatus = 'verified' | 'needs_review' | 'conflict' | 'unverified';
export type ExplanationSource = 'direct' | 'inferred' | 'external' | 'no_basis';
export type LanguageMode = 'vi' | 'bilingual';

export interface QuestionSource {
  id: QuestionSourceId;
  name: string;
  file: string;
  pdfUrl: string;
  page: number;
  originalNumber: number;
}

export interface TextbookReference {
  file: string;
  pdfUrl: string;
  page: number;
  chapter?: number;
  label: string;
  excerpt: string;
  isSupplementary?: boolean;
}

export interface Question {
  id: string;
  chapter: number;
  topic: string;
  type: QuestionType;
  isEnglish: boolean;
  /** Vietnamese display text (for English questions, this is the translated text) */
  question: string;
  /** Vietnamese display options */
  options: string[];
  /** Preserved verbatim English question (only present when isEnglish === true) */
  originalQuestion?: string;
  /** Preserved verbatim English options (only present when isEnglish === true) */
  originalOptions?: string[];
  /** Verified primary correct index (-1 if unverified / no valid basis) */
  correctIndex: number;
  /** Present if the question genuinely has multiple correct options (e.g., "Identify 2 rows") */
  correctIndices?: number[];
  /** Marked answer(s) in original PDF (for transparency & audit comparison) */
  originalCorrectIndices?: number[];
  explanation: string;
  theoryBasis?: string;
  source: QuestionSource;
  reference?: TextbookReference;
  verificationStatus: VerificationStatus;
  reasoningType: 'direct' | 'inferred' | 'no_basis';
  explanationSource?: ExplanationSource;
  auditNote?: string;
  suggestedFix?: string;
  /** For image-based sets like TNO: relative URLs under /tno-images/ */
  sourceImages?: string[];
  /** True when the question stem or options rely on a visual diagram in sourceImages */
  hasDiagram?: boolean;
  /** True when image quality/blur/crop requires manual human verification */
  needsManualReview?: boolean;
  /** Knowledge unit classification for TNO – Phân loại theo đơn vị kiến thức */
  knowledgeUnitId?: string;
  knowledgeUnitName?: string;
  originalTnoId?: string;
}

export interface ChapterDefinition {
  term: string;
  desc: string;
}

export interface ChapterSection {
  id: string;
  title: string;
  pageRange: string;
  startPage: number;
  definitions: ChapterDefinition[];
  keyPoints: string[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface Chapter {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  pdfFile: string;
  pdfUrl: string;
  startPage: number;
  endPage: number;
  summary: string;
  sections: ChapterSection[];
  mustRemember: string[];
  comparisons: ComparisonTable[];
}

export interface AnswerRecord {
  isCorrect: boolean;
  selectedIndex?: number;
  updatedAt: string;
}

export interface ExamChapterStat {
  chapter: number;
  correct: number;
  total: number;
}

export interface ExamAttempt {
  id: string;
  date: string;
  chapters: number[];
  totalQuestions: number;
  correctCount: number;
  score10: number;
  durationSeconds: number;
  timeUsedSeconds: number;
  byChapter: ExamChapterStat[];
}

export interface StudyProgress {
  answered: Record<string, AnswerRecord>;
  wrongIds: string[];
  favoriteIds: string[];
  bookmarkedNotes: string[];
  completedSections: string[];
  examHistory: ExamAttempt[];
  darkMode: boolean;
  languageMode: LanguageMode;
}

export interface PdfTarget {
  title: string;
  url: string;
  initialPage?: number;
}
