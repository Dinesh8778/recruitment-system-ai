import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import toast from 'react-hot-toast';
import { getAnalyticsReport, exportJobCSV } from '../api/analytics.api';
import { getJobs } from '../api/jobs.api';

const StatCard = ({ label, value, color, sub }) => (
  <div className={`bg-slate-900 border rounded-xl p-6 border-slate-800 flex flex-col gap-2 hover:border-${color}-500/30 transition-all`}>
    <span className="text-xs uppercase font-bold text-slate-500 tracking-widest">{label}</span>
    <span className={`text-4xl font-black text-${color}-400`}>{value}</span>
    {sub && <span className="text-xs text-slate-500 font-medium">{sub}</span>}
  </div>
);

const ScoreBar = ({ value, max = 100, color }) => (
  <div className="w-full bg-slate-800 rounded-full h-2">
    <div
      className={`h-2 rounded-full bg-${color}-500 transition-all duration-700`}
      style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
    />
  </div>
);

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

const Analytics = () => {
  const [report, setReport] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [reportRes, jobsRes] = await Promise.all([
        getAnalyticsReport(),
        getJobs(),
      ]);
      if (reportRes.data?.success) setReport(reportRes.data.data);
      if (jobsRes.data?.success) {
        setJobs(jobsRes.data.data || []);
        if (jobsRes.data.data?.[0]) setSelectedJobId(jobsRes.data.data[0].id);
      }
    } catch (err) {
      toast.error('Failed to load analytics data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleExport = async () => {
    if (!selectedJobId) return toast.error('Select a job to export.');
    setIsExporting(true);
    try {
      const job = jobs.find((j) => j.id === selectedJobId);
      await exportJobCSV(selectedJobId, job?.title);
      toast.success('CSV downloaded!');
    } catch {
      toast.error('Export failed. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500" />
          <span className="font-semibold text-slate-400">Loading analytics...</span>
        </div>
      </div>
    );
  }

  const d = report || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Recruitment Analytics</h1>
          <p className="text-xs text-slate-400 font-medium mt-1">Live insights from your recruitment pipeline</p>
        </div>
        <Link
          to="/compare"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-lg text-sm font-bold hover:bg-indigo-500/20 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Compare Candidates
        </Link>
      </div>

      {/* Score Overview */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-slate-500 tracking-widest">Score Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard label="Total Applicants" value={d.totalApplicants ?? 0} color="emerald" sub={`Across ${d.totalJobs ?? 0} jobs`} />
          <StatCard label="Strong Match 80+" value={d.scoreDistribution?.strong ?? 0} color="emerald" sub="High priority candidates" />
          <StatCard label="Moderate 60-79" value={d.scoreDistribution?.moderate ?? 0} color="yellow" sub="Worth reviewing" />
          <StatCard label="Weak < 60" value={d.scoreDistribution?.weak ?? 0} color="rose" sub="Low fit candidates" />
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center gap-2">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-widest">Shortlist Rate</span>
            <span className="text-5xl font-black text-emerald-400">{d.shortlistRate ?? 0}%</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center gap-2">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-widest">Avg AI Score</span>
            <span className="text-5xl font-black text-indigo-400">{d.avgScore ?? 0}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center gap-2">
            <span className="text-xs uppercase font-bold text-slate-500 tracking-widest">Avg Confidence</span>
            <span className="text-5xl font-black text-teal-400">{d.avgConfidence ?? 0}</span>
          </div>
        </div>
      </section>

      {/* Charts */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-slate-500 tracking-widest">Charts</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Applications per Day */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Applications (Last 30 Days)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={d.applicationsPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => v.slice(5)}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  interval={4}
                />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#10b981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Missing Skills */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Top Missing Skills</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={d.topMissingSkills || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} allowDecimals={false} />
                <YAxis dataKey="skill" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} width={90} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {(d.topMissingSkills || []).map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Job Performance */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 lg:col-span-2">
            <h3 className="text-sm font-bold text-white">Job Performance — Avg Score</h3>
            {(d.jobPerformance || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">No job performance data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={d.jobPerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="jobTitle"
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8' }}
                    formatter={(v, n) => [v, n === 'avgScore' ? 'Avg Score' : n]}
                  />
                  <Bar dataKey="avgScore" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Export */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-slate-500 tracking-widest">Export Candidates</h2>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-400 mb-2">Select Job</label>
            <select
              id="export-job-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full sm:w-80 bg-slate-950 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
          </div>
          <button
            id="export-csv-btn"
            onClick={handleExport}
            disabled={isExporting || !selectedJobId}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-lg transition-all shadow-lg shadow-emerald-500/20"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white" />
                Exporting...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export CSV
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};

export default Analytics;
