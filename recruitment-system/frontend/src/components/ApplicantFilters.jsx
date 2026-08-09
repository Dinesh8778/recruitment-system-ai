import React from 'react';

const ApplicantFilters = ({ status, setStatus, minScore, setMinScore, search, setSearch }) => {
  const statuses = [
    { value: 'All', label: 'All Statuses' },
    { value: 'APPLIED', label: 'Applied' },
    { value: 'UNDER_REVIEW', label: 'Under Review' },
    { value: 'SHORTLISTED', label: 'Shortlisted' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'HIRED', label: 'Hired' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 shadow-xl flex flex-col lg:flex-row gap-5 items-stretch lg:items-center justify-between">
      {/* Search Input */}
      <div className="flex-1 min-w-[200px]">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Search Candidate</label>
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-205 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
          <svg className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </div>

      {/* Status Filter */}
      <div className="w-full lg:w-[220px]">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Application Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer transition-all"
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Min Score Slider */}
      <div className="w-full lg:w-[240px] flex flex-col justify-start">
        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
          <span>Min Match Score</span>
          <span className="text-emerald-450">{minScore}%</span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="0"
            max="100"
            value={minScore}
            onChange={(e) => setMinScore(parseInt(e.target.value, 10))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          <button
            onClick={() => setMinScore(0)}
            type="button"
            className="text-[10px] font-bold text-slate-500 hover:text-slate-300 transition-all cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicantFilters;
export { ApplicantFilters };
