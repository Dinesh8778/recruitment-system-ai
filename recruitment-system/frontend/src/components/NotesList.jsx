import React, { useState } from 'react';

const NotesList = ({ notes, onAddNote }) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || content.trim().length < 5) return;

    setIsSubmitting(true);
    try {
      await onAddNote(content);
      setContent('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">HR Evaluation Notes</h3>
        <p className="text-xs text-slate-400 mt-0.5">Log interviews checklists, feedback notes, and evaluation comments.</p>
      </div>

      {/* Add note form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add manual evaluation findings (min 5 characters)..."
          rows="3"
          className="w-full bg-slate-950 border border-slate-800/80 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all duration-300"
        ></textarea>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || content.trim().length < 5}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-800 disabled:cursor-not-allowed text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition-all duration-300 shadow-md"
          >
            {isSubmitting ? 'Posting...' : 'Save Note'}
          </button>
        </div>
      </form>

      {/* List notes */}
      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
        {!notes || notes.length === 0 ? (
          <p className="text-sm text-slate-500 italic text-center py-4">No notes recorded for this applicant.</p>
        ) : (
          notes.map((n) => (
            <div key={n.id} className="bg-slate-950/30 border border-slate-800/60 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-slate-300">{n.hr?.name || 'Recruiter'}</span>
                <span className="text-slate-500 font-medium">{formatDate(n.createdAt)}</span>
              </div>
              <p className="text-sm text-slate-350 leading-relaxed break-words">{n.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesList;
export { NotesList };
