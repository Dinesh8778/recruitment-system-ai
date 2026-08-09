import React from 'react';
import { Link } from 'react-router-dom';
import ScoreBadge from './ScoreBadge';
import StatusDropdown from './StatusDropdown';

const CandidateTable = ({ applicants, onStatusChange }) => {
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-950/60 text-slate-400">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Match Score</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">AI Recommendation</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Questions</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Applied Date</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-900/30 text-sm text-slate-350">
            {!applicants || applicants.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-12 text-center text-slate-500 italic">
                  No applicants match the current criteria.
                </td>
              </tr>
            ) : (
              applicants.map((a) => (
                <tr key={a.id} className="hover:bg-slate-800/20 transition-all duration-200">
                  <td className="px-6 py-4 font-bold text-white whitespace-nowrap">{a.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{a.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ScoreBadge score={a.aiScore} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {a.aiRecommendation ? (
                      <span
                        className={`inline-flex items-center text-xs font-bold ${
                          a.aiRecommendation === 'Shortlist' ? 'text-emerald-400' : 'text-rose-450'
                        }`}
                      >
                        {a.aiRecommendation}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic font-medium">Pending</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusDropdown
                      currentStatus={a.status}
                      onChange={(newStatus) => onStatusChange(a.id, newStatus)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        a.questionsGenerated
                          ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          : 'bg-slate-850 text-slate-400 animate-pulse border border-slate-700'
                      }`}
                    >
                      {a.questionsGenerated ? 'Yes' : 'Loading'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-medium">
                    {formatDate(a.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <Link
                      to={`/applicants/${a.id}`}
                      className="inline-flex px-3.5 py-1.5 font-bold rounded-lg text-emerald-400 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500 hover:text-slate-950 transition-all duration-300 shadow-md"
                    >
                      View Profile
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidateTable;
export { CandidateTable };
