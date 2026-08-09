import React from 'react';

const StatCard = ({ title, value, description, color = 'emerald' }) => {
  let borderGrad = 'from-emerald-500/10';
  if (color === 'blue') borderGrad = 'from-blue-500/10';
  if (color === 'rose') borderGrad = 'from-rose-500/10';
  if (color === 'indigo') borderGrad = 'from-indigo-500/10';

  return (
    <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-355">
      <div className={`absolute top-0 right-0 h-24 w-24 bg-gradient-to-br ${borderGrad} to-transparent rounded-bl-full pointer-events-none group-hover:scale-115 transition-transform duration-300`}></div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{title}</p>
      <div className="mt-3 flex items-baseline">
        <p className="text-4xl font-black text-white leading-none tracking-tight">{value}</p>
      </div>
      {description && (
        <p className="mt-2 text-xs text-slate-500 font-semibold">{description}</p>
      )}
    </div>
  );
};

export default StatCard;
