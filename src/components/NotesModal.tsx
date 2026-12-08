import React, { useState } from 'react';
import { useCampus } from '../context/CampusContext';
import { PersonalNote } from '../types';
import {
  PenTool,
  Plus,
  Trash2,
  X,
  BookOpen,
  Search,
  Save,
  List,
  Edit3,
} from 'lucide-react';

export const NotesModal: React.FC = () => {
  const { notes, saveNote, deleteNote, setActiveModal } = useCampus();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || 'new');
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('editor');

  const activeNote = notes.find((n) => n.id === activeNoteId);
  const [editTitle, setEditTitle] = useState(activeNote?.title || '');
  const [editText, setEditText] = useState(activeNote?.text || '');
  const [saveStatus, setSaveStatus] = useState(false);

  const handleSelectNote = (note: PersonalNote) => {
    setActiveNoteId(note.id);
    setEditTitle(note.title);
    setEditText(note.text);
    setMobileView('editor');
  };

  const handleNewNote = () => {
    setActiveNoteId('new');
    setEditTitle('');
    setEditText('');
    setMobileView('editor');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() && !editText.trim()) return;

    const saved = saveNote({
      id: activeNoteId !== 'new' ? activeNoteId : undefined,
      title: editTitle.trim() || 'Untitled Note',
      text: editText,
    });

    setActiveNoteId(saved.id);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.contentTitle && n.contentTitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl h-[88vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-800 bg-slate-900/90 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30 shrink-0">
              <PenTool className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-white tracking-tight truncate">
                Desk Notes
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Private study notes synced to your account
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal('none')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden grid grid-cols-2 gap-1 p-2 border-b border-slate-800 bg-slate-950/80 text-xs font-mono">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 ${
              mobileView === 'list'
                ? 'bg-slate-800 text-teal-400 font-semibold'
                : 'text-slate-400'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Saved ({notes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 ${
              mobileView === 'editor'
                ? 'bg-slate-800 text-teal-400 font-semibold'
                : 'text-slate-400'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
        </div>

        {/* Split View Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Notes List Column */}
          <div
            className={`${
              mobileView === 'list' ? 'flex' : 'hidden'
            } md:flex w-full md:w-80 border-r border-slate-800 bg-slate-950/60 p-4 flex-col justify-between overflow-hidden flex-1 md:flex-none`}
          >
            <div className="space-y-3 overflow-y-auto flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  My Notes ({notes.length})
                </span>
                <button
                  onClick={handleNewNote}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Note</span>
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2 pt-1">
                {filteredNotes.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    {notes.length === 0
                      ? 'No saved notes yet. Write one in the editor!'
                      : 'No notes match your search.'}
                  </p>
                ) : (
                  filteredNotes.map((n) => {
                    const isSelected = n.id === activeNoteId;
                    return (
                      <div
                        key={n.id}
                        onClick={() => handleSelectNote(n)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                          isSelected
                            ? 'bg-slate-800 border-teal-500/60 shadow'
                            : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-slate-100 truncate">{n.title}</h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              void deleteNote(n.id);
                              if (activeNoteId === n.id) handleNewNote();
                            }}
                            className="text-slate-500 hover:text-rose-400 transition p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-slate-400 line-clamp-2 mt-1 text-[11px] leading-relaxed">
                          {n.text}
                        </p>

                        {n.contentTitle && (
                          <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-950/50 px-2 py-0.5 rounded truncate">
                            <BookOpen className="w-3 h-3 shrink-0" />
                            <span className="truncate">{n.contentTitle}</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500">
              Notes are private and synced to Firestore.
            </div>
          </div>

          {/* Active Note Editor */}
          <div
            className={`${
              mobileView === 'editor' ? 'flex' : 'hidden'
            } md:flex flex-1 flex-col p-4 sm:p-6 bg-slate-900 overflow-hidden`}
          >
            <form onSubmit={handleSave} className="flex-1 flex flex-col space-y-4 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <input
                  type="text"
                  required
                  placeholder="Note Title..."
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-lg sm:text-xl font-bold bg-transparent border-none text-white focus:outline-none flex-1 min-w-[180px] placeholder-slate-500"
                />

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-emerald-400 font-medium">
                    {saveStatus ? 'Saved!' : ''}
                  </span>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs shadow-md transition active:scale-95"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Note</span>
                  </button>
                </div>
              </div>

              {activeNote?.contentTitle && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                  <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Linked lesson: <strong className="text-white">{activeNote.contentTitle}</strong>
                  </span>
                </div>
              )}

              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="Write your study notes, formulas, code snippets, or key takeaways..."
                className="w-full flex-1 p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono text-xs resize-none focus:outline-none focus:border-teal-500 leading-relaxed"
              />
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
