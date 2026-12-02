import { useEffect, useState, useCallback } from 'react';
import type { ExamAttempt, LanguageMode, StudyProgress } from '../types';

const STORAGE_KEY = 'csdl_ptit_study_progress_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  answered: {},
  wrongIds: [],
  favoriteIds: [],
  bookmarkedNotes: [],
  completedSections: [],
  examHistory: [],
  darkMode: false,
  languageMode: 'vi',
};

function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.darkMode]);

  const recordAnswer = useCallback((questionId: string, isCorrect: boolean, selectedIndex?: number) => {
    setProgress((prev) => {
      const nextWrong = isCorrect
        ? prev.wrongIds.filter((id) => id !== questionId)
        : prev.wrongIds.includes(questionId)
          ? prev.wrongIds
          : [questionId, ...prev.wrongIds];
      return {
        ...prev,
        answered: {
          ...prev.answered,
          [questionId]: {
            isCorrect,
            selectedIndex,
            updatedAt: new Date().toISOString(),
          },
        },
        wrongIds: nextWrong,
      };
    });
  }, []);

  const removeWrongId = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongIds: prev.wrongIds.filter((id) => id !== questionId),
    }));
  }, []);

  const toggleFavorite = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.favoriteIds.includes(questionId);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== questionId)
          : [questionId, ...prev.favoriteIds],
      };
    });
  }, []);

  const toggleBookmarkNote = useCallback((noteKey: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedNotes.includes(noteKey);
      return {
        ...prev,
        bookmarkedNotes: exists
          ? prev.bookmarkedNotes.filter((k) => k !== noteKey)
          : [...prev.bookmarkedNotes, noteKey],
      };
    });
  }, []);

  const toggleCompletedSection = useCallback((sectionId: string) => {
    setProgress((prev) => {
      const exists = prev.completedSections.includes(sectionId);
      return {
        ...prev,
        completedSections: exists
          ? prev.completedSections.filter((s) => s !== sectionId)
          : [...prev.completedSections, sectionId],
      };
    });
  }, []);

  const addExamAttempt = useCallback((attempt: ExamAttempt) => {
    setProgress((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 30),
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setLanguageMode = useCallback((mode: LanguageMode) => {
    setProgress((prev) => ({ ...prev, languageMode: mode }));
  }, []);

  const resetProgress = useCallback(() => {
    try {
      localStorage.removeItem('csdl_ptit_active_practice_v1');
      localStorage.removeItem('csdl_ptit_active_exam_v1');
    } catch {
      // Ignore
    }
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      darkMode: prev.darkMode,
      languageMode: prev.languageMode,
    }));
  }, []);

  return {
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
  };
}
