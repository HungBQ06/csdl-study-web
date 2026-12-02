import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  Database,
  FolderPlus,
  Languages,
  Layers,
  LayoutDashboard,
  Library,
  Moon,
  PenTool,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type { LanguageMode, NavTab } from '../types';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  wrongCount: number;
  totalQuestions: number;
  tnoCount: number;
  tnoUnitCount: number;
  darkMode: boolean;
  languageMode: LanguageMode;
  onToggleDarkMode: () => void;
  onSetLanguageMode: (mode: LanguageMode) => void;
  onResetProgress: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'chapters', label: 'Học theo chương', icon: BookOpen },
  { id: 'bank', label: 'Ngân hàng câu hỏi', icon: Library },
  { id: 'tno', label: 'Bộ đề TNO', icon: FolderPlus },
  { id: 'tno_unit', label: 'TNO theo kiến thức', icon: Layers },
  { id: 'practice', label: 'Luyện tập', icon: PenTool },
  { id: 'exam', label: 'Thi thử', icon: ClipboardCheck },
  { id: 'wrong', label: 'Câu hỏi đã sai', icon: AlertCircle },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  wrongCount,
  totalQuestions,
  tnoCount,
  tnoUnitCount,
  darkMode,
  languageMode,
  onToggleDarkMode,
  onSetLanguageMode,
  onResetProgress,
}: SidebarProps) {
  const handleReset = () => {
    if (
      window.confirm(
        'Bạn có chắc muốn xóa toàn bộ tiến độ học tập, câu đã làm, câu sai, đánh dấu và lịch sử thi thử không?'
      )
    ) {
      onResetProgress();
    }
  };

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-screen sticky top-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-tight">
              CSDL – PTIT
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ôn tập Cơ sở dữ liệu</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.id === 'wrong' && wrongCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  {wrongCount}
                </span>
              )}
              {item.id === 'bank' && (
                <span className="text-xs text-slate-400 dark:text-slate-500">{totalQuestions}</span>
              )}
              {item.id === 'tno' && (
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {tnoCount}
                </span>
              )}
              {item.id === 'tno_unit' && (
                <span className="text-xs font-medium text-violet-600 dark:text-violet-400">
                  {tnoUnitCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
        <button
          onClick={() => onSetLanguageMode(languageMode === 'vi' ? 'bilingual' : 'vi')}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="Chuyển chế độ hiển thị cho câu hỏi tiếng Anh"
        >
          <span className="flex items-center gap-2.5">
            <Languages className="w-4 h-4 text-indigo-500" />
            {languageMode === 'bilingual' ? 'Song ngữ Anh–Việt' : 'Chỉ tiếng Việt'}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold">
            {languageMode === 'bilingual' ? 'EN+VI' : 'VI'}
          </span>
        </button>

        <button
          onClick={onToggleDarkMode}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {darkMode ? 'Chế độ sáng' : 'Chế độ tối'}
        </button>

        <button
          onClick={handleReset}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Xóa dữ liệu học tập
        </button>
      </div>
    </aside>
  );
}
