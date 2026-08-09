import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const AnalyticsChart = ({ applicantsPerJob, applicantsByStatus }) => {
  const COLORS = {
    APPLIED: '#3b82f6',
    UNDER_REVIEW: '#6366f1',
    SHORTLISTED: '#10b981',
    REJECTED: '#f43f5e',
    HIRED: '#a855f7',
  };

  const pieData = Object.entries(applicantsByStatus || {})
    .map(([key, val]) => ({
      name: key.replace('_', ' '),
      value: val,
      color: COLORS[key] || '#94a3b8',
    }))
    .filter((item) => item.value > 0);

  const formatTooltip = (value) => [`${value} Candidates`];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Role Counts Bar Chart */}
      <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-base font-bold text-white">Applications per Role</h3>
          <p className="text-xs text-slate-400 mt-0.5">Distribution of candidate applications across active openings.</p>
        </div>
        <div className="h-[280px] w-full">
          {!applicantsPerJob || applicantsPerJob.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 italic text-sm">
              No job postings available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="105%">
              <BarChart data={applicantsPerJob} margin={{ top: 20, right: 10, left: -25, bottom: 5 }}>
                <XAxis dataKey="jobTitle" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Bar dataKey="count" fill="url(#barGrad)" radius={[4, 4, 0, 0]}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Candidacy Status Pie Chart */}
      <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-base font-bold text-white">Candidates Status Breakdown</h3>
          <p className="text-xs text-slate-400 mt-0.5">Summary of applications sorted by progress state parameters.</p>
        </div>
        <div className="h-[280px] w-full flex flex-col sm:flex-row items-center justify-center gap-6">
          {pieData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 italic text-sm">
              No applicant stats recorded yet.
            </div>
          ) : (
            <>
              <div className="h-full w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="56%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                      formatter={formatTooltip}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2.5 w-full sm:w-1/2">
                {pieData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }}></span>
                    <span className="capitalize">{d.name.toLowerCase()}</span>
                    <span className="ml-auto text-white font-bold">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsChart;
export { AnalyticsChart };
