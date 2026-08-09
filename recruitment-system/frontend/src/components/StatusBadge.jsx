import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = (status || '').toUpperCase().replace(' ', '_');

  let bgClass = 'bg-slate-800 text-slate-400 border-slate-700';

  if (normalized === 'APPLIED') {
    bgClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  } else if (normalized === 'UNDER_REVIEW') {
    bgClass = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
  } else if (normalized === 'SHORTLISTED') {
    bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (normalized === 'REJECTED') {
    bgClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  } else if (normalized === 'HIRED') {
    bgClass = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
  } else if (normalized === 'ACTIVE') {
    bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (normalized === 'DRAFT') {
    bgClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  } else if (normalized === 'CLOSED') {
    bgClass = 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }

  const cleanLabel = normalized.replace('_', ' ');

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-md border ${bgClass}`}>
      {cleanLabel}
    </span>
  );
};

export default StatusBadge;
