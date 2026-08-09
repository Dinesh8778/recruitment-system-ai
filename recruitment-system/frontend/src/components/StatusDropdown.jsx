import React from 'react';

const StatusDropdown = ({ currentStatus, onChange, disabled = false }) => {
  const statuses = [
    { value: 'APPLIED', label: 'Applied' },
    { value: 'UNDER_REVIEW', label: 'Under Review' },
    { value: 'SHORTLISTED', label: 'Shortlisted' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'HIRED', label: 'Hired' },
  ];

  return (
    <select
      value={currentStatus || 'APPLIED'}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="bg-slate-900 text-slate-100 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
    >
      {statuses.map((s) => (
        <option key={s.value} value={s.value} className="bg-slate-950 text-slate-100">
          {s.label}
        </option>
      ))}
    </select>
  );
};

export default StatusDropdown;
export { StatusDropdown };
