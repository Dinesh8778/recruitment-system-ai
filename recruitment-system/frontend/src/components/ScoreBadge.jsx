import React from 'react';

const ScoreBadge = ({ score }) => {
  if (score === null || score === undefined) {
    return (
      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-800 text-slate-400 animate-pulse border border-slate-700">
        Processing
      </span>
    );
  }

  let bgClass = '';
  let textClass = '';
  let borderClass = '';
  let label = '';

  if (score >= 80) {
    bgClass = 'bg-emerald-500/10';
    textClass = 'text-emerald-400';
    borderClass = 'border-emerald-500/20';
    label = 'Strong Match';
  } else if (score >= 60) {
    bgClass = 'bg-amber-500/10';
    textClass = 'text-amber-400';
    borderClass = 'border-amber-500/20';
    label = 'Moderate Match';
  } else {
    bgClass = 'bg-rose-500/10';
    textClass = 'text-rose-400';
    borderClass = 'border-rose-500/20';
    label = 'Weak Match';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${bgClass} ${textClass} ${borderClass}`}>
      {score}% - {label}
    </span>
  );
};

export default ScoreBadge;
export { ScoreBadge };
