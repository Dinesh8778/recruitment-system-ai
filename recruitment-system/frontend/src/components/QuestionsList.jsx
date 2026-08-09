import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

const QuestionsList = ({ questions }) => {
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'AI_Interview_Questions',
  });

  if (!questions || questions.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl text-center">
        <p className="text-slate-400">No interview questions generated yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">AI-Generated Interview Questions</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tailored questions referencing candidate's specific background and technical gaps.
          </p>
        </div>
        <button
          onClick={handlePrint}
          type="button"
          className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-slate-950 flex items-center gap-1.5 cursor-pointer shadow-lg transition-all duration-300"
        >
          <svg className="w-4 h-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h8z"></path>
          </svg>
          Print Sheet
        </button>
      </div>

      <div ref={componentRef} className="space-y-4 print:text-slate-900 print:bg-white print:p-8">
        {/* Only visible during print */}
        <div className="hidden print:block border-b border-slate-300 pb-4 mb-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">AI Interview Questionnaire</h2>
          <p className="text-xs text-slate-500 mt-1">Antigravity AI Recruitment Assistant - Candidate Technical Assessment Screen</p>
        </div>

        {questions.map((q, idx) => (
          <div
            key={idx}
            className="bg-slate-950/40 border border-slate-805/60 rounded-lg p-5 hover:border-slate-700/60 print:border-slate-300 print:bg-transparent print:shadow-none transition-all duration-300"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 print:bg-slate-100 print:text-slate-700 print:border-slate-350">
                {q.category}
              </span>
              <span className="text-[10px] text-slate-500 print:text-slate-400 font-bold">QUESTION #{idx + 1}</span>
            </div>
            <p className="text-slate-200 mt-2 font-bold text-sm tracking-wide leading-relaxed print:text-slate-900">
              {q.question}
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800/40 flex flex-col gap-1 print:border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Evaluation Focus</span>
              <p className="text-xs text-slate-400 italic leading-relaxed print:text-slate-600">
                {q.intent}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionsList;
export { QuestionsList };
