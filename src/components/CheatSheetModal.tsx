import React, { useState } from 'react';
import { CS_CHEAT_SHEETS, CheatSheetData } from '../data/cheatSheetsData';
import { X, Search, BookOpen, ExternalLink, CheckCircle2, Layers, Cpu, Database, Network } from 'lucide-react';

interface CheatSheetModalProps {
  sheetId: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata';
  isOpen: boolean;
  onClose: () => void;
  onStartQuiz?: (topic: string) => void;
}

export const CheatSheetModal: React.FC<CheatSheetModalProps> = ({
  sheetId,
  isOpen,
  onClose,
  onStartQuiz,
}) => {
  const [activeSheetId, setActiveSheetId] = useState<CheatSheetData['id']>(sheetId);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentSheet = CS_CHEAT_SHEETS[activeSheetId] || CS_CHEAT_SHEETS.cs_dbms;

  const filteredSections = currentSheet.sections.filter((sec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q) ||
      sec.keyPoints.some((p) => p.toLowerCase().includes(q)) ||
      sec.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const getIconForCategory = (id: string) => {
    switch (id) {
      case 'cs_dbms':
        return <Database size={16} className="text-[#00D2B4]" />;
      case 'cs_networking':
        return <Network size={16} className="text-[#06B6D4]" />;
      case 'cs_sysdesign':
        return <Layers size={16} className="text-[#6366F1]" />;
      case 'cs_bigdata':
        return <Cpu size={16} className="text-[#F59E0B]" />;
      default:
        return <BookOpen size={16} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="relative flex flex-col w-full max-w-5xl h-[92vh] rounded-2xl bg-[#051311] border border-[#0C2D29] shadow-2xl overflow-hidden text-[#C6D1CE]">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[#0B2824] border-b border-[#0C2D29]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[#00D2B4]">
              {getIconForCategory(activeSheetId)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  Featured Academic Cheat Sheet
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${currentSheet.badgeColor}`}>
                  {currentSheet.totalTopics} Core Modules
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">
                {currentSheet.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#C6D1CE] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cheat sheet selector tabs */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 bg-[#081f1c] border-b border-[#0C2D29] overflow-x-auto">
          {Object.values(CS_CHEAT_SHEETS).map((sheet) => (
            <button
              key={sheet.id}
              type="button"
              onClick={() => {
                setActiveSheetId(sheet.id);
                setSelectedTopicId(null);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeSheetId === sheet.id
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-sm'
                  : 'text-[#C6D1CE]/70 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {getIconForCategory(sheet.id)}
              <span>{sheet.category}</span>
            </button>
          ))}
        </div>

        {/* Search and filter bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#071917] border-b border-[#0C2D29]">
          <div className="relative w-full sm:w-80">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C6D1CE]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search concepts, protocols, formulas..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-[#0B2824]/60 border border-[#0C2D29] text-white placeholder-[#C6D1CE]/40 focus:outline-none focus:border-[#00D2B4]"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[#C6D1CE]/70">
            <span>{currentSheet.readTime}</span>
            {onStartQuiz && (
              <button
                type="button"
                onClick={() => onStartQuiz(currentSheet.category)}
                className="px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-[#00D2B4] border border-emerald-500/30 font-medium transition-all"
              >
                Launch AI Quiz on {currentSheet.category}
              </button>
            )}
          </div>
        </div>

        {/* Content Body: Sidebar Navigation + Main Reading Pane */}
        <div className="flex-1 flex overflow-hidden">
          {/* Quick Index Sidebar */}
          <div className="hidden md:flex flex-col w-64 border-r border-[#0C2D29] bg-[#051311] overflow-y-auto p-3 space-y-1">
            <span className="text-[11px] font-mono text-[#C6D1CE]/50 px-2 py-1 uppercase tracking-wider">
              Topic Directory ({filteredSections.length})
            </span>
            {filteredSections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(sec.id);
                  const el = document.getElementById(sec.id);
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-2 ${
                  selectedTopicId === sec.id
                    ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                    : 'text-[#C6D1CE]/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="w-4 text-[10px] font-mono text-emerald-400/70">
                  {sec.number}.
                </span>
                <span className="truncate">{sec.title}</span>
              </button>
            ))}
          </div>

          {/* Main Sections Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#051311]">
            <div className="p-4 rounded-xl bg-[#0B2824]/40 border border-[#0C2D29]">
              <p className="text-xs sm:text-sm text-[#C6D1CE] leading-relaxed">
                {currentSheet.overview}
              </p>
            </div>

            {filteredSections.map((sec) => (
              <div
                key={sec.id}
                id={sec.id}
                className="p-5 rounded-xl bg-[#0B2824]/60 border border-[#0C2D29] hover:border-emerald-500/30 transition-all space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-emerald-500/10 text-[#00D2B4] border border-emerald-500/20">
                      #{sec.number}
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      {sec.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {sec.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 text-emerald-400/80 border border-white/5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#C6D1CE] font-medium leading-relaxed">
                  {sec.summary}
                </p>

                <div className="space-y-1.5 pt-1">
                  {sec.keyPoints.map((point, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#C6D1CE]/90">
                      <CheckCircle2 size={15} className="text-[#00D2B4] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                {sec.codeOrDiagram && (
                  <div className="mt-3 p-3 rounded-lg bg-black/60 border border-[#0C2D29] overflow-x-auto">
                    <pre className="text-xs font-mono text-emerald-300 leading-relaxed">
                      {sec.codeOrDiagram}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer info bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#0B2824] border-t border-[#0C2D29] text-xs">
          <span className="text-[#C6D1CE]/70">
            Source: Academic Core Computer Science Engineering Curriculum
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium transition-colors"
          >
            Close Cheat Sheet
          </button>
        </div>
      </div>
    </div>
  );
};
