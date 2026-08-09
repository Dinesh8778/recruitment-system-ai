import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { compareApplicants } from '../api/analytics.api';
import { getJobs } from '../api/jobs.api';
import { getApplicantsList } from '../api/applicants.api';

const STATUS_COLORS = {
  APPLIED: 'text-blue-400',
  UNDER_REVIEW: 'text-yellow-400',
  SHORTLISTED: 'text-emerald-400',
  REJECTED: 'text-rose-400',
  HIRED: 'text-purple-400',
};

const ScoreBar = ({ value }) => {
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="mt-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-black" style={{ color }}>
          {value !== null && value !== undefined ? value : '—'}
        </span>
        <span className="text-xs text-slate-500">/ 100</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${value ?? 0}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

const SkillTag = ({ skill, variant }) => (
  <span
    className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold mr-1 mb-1 ${
      variant === 'matched'
        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
    }`}
  >
    {skill}
  </span>
);

const CandidateSelector = ({ label, jobs, onSelect, selectedApplicant }) => {
  const [selectedJob, setSelectedJob] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    if (!selectedJob) return;
    setLoadingApplicants(true);
    getApplicantsList(selectedJob, { limit: 100 })
      .then((res) => {
        if (res.success) setApplicants(res.data || []);
      })
      .catch(() => {})
      .finally(() => setLoadingApplicants(false));
  }, [selectedJob]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
      <select
        className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        value={selectedJob}
        onChange={(e) => { setSelectedJob(e.target.value); onSelect(null); }}
      >
        <option value="">Select Job...</option>
        {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
      </select>

      {selectedJob && (
        <select
          className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          value={selectedApplicant?.id || ''}
          onChange={(e) => {
            const found = applicants.find((a) => a.id === e.target.value);
            onSelect(found || null);
          }}
          disabled={loadingApplicants}
        >
          <option value="">{loadingApplicants ? 'Loading...' : 'Select Candidate...'}</option>
          {applicants.map((a) => (
            <option key={a.id} value={a.id}>{a.name} {a.aiScore !== null ? `(${a.aiScore})` : '(pending)'}</option>
          ))}
        </select>
      )}

      {selectedApplicant && (
        <div className="flex items-center gap-2 mt-2">
          <div className="h-8 w-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-black text-sm">
            {selectedApplicant.name?.[0]}
          </div>
          <div>
            <div className="text-sm font-bold text-white">{selectedApplicant.name}</div>
            <div className="text-xs text-slate-400">{selectedApplicant.email}</div>
          </div>
        </div>
      )}
    </div>
  );
};

const CompareApplicants = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [slots, setSlots] = useState([null, null, null]);
  const [compareData, setCompareData] = useState(null);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    getJobs().then((res) => {
      if (res.data?.success) setJobs(res.data.data || []);
    }).catch(() => {});

    // Handle pre-filled IDs from URL (e.g., /compare?ids=id1,id2)
    const preIds = searchParams.get('ids');
    if (preIds) {
      const ids = preIds.split(',').filter(Boolean);
      if (ids.length >= 2) {
        handleCompare(ids);
      }
    }
  }, []);

  const handleCompare = async (ids) => {
    const validIds = (ids || slots.filter(Boolean).map((s) => s.id));
    if (validIds.length < 2) {
      return toast.error('Select at least 2 candidates to compare.');
    }
    setIsComparing(true);
    try {
      const res = await compareApplicants(validIds);
      if (res.data?.success) {
        setCompareData(res.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Compare failed.');
    } finally {
      setIsComparing(false);
    }
  };

  const selectedCount = slots.filter(Boolean).length;

  const rows = [
    { label: 'Match Score', render: (c) => <ScoreBar value={c.aiScore} /> },
    { label: 'AI Confidence', render: (c) => c.confidence !== null ? <ScoreBar value={c.confidence} /> : <span className="text-slate-500 text-sm">N/A</span> },
    { label: 'Experience', render: (c) => <span className="text-white font-bold">{c.experienceYears !== null ? `${c.experienceYears} yr${c.experienceYears !== 1 ? 's' : ''}` : '—'}</span> },
    {
      label: 'Recommendation',
      render: (c) => (
        <span className={`font-bold text-sm ${c.recommendation === 'Shortlist' ? 'text-emerald-400' : 'text-rose-400'}`}>
          {c.recommendation || '—'}
        </span>
      ),
    },
    {
      label: 'Status',
      render: (c) => (
        <span className={`font-bold text-sm ${STATUS_COLORS[c.status] || 'text-slate-400'}`}>
          {c.status?.replace('_', ' ')}
        </span>
      ),
    },
    {
      label: 'Matched Skills',
      render: (c) => (
        <div className="flex flex-wrap">
          {(c.matchedSkills || []).length > 0
            ? c.matchedSkills.map((s, i) => <SkillTag key={i} skill={s} variant="matched" />)
            : <span className="text-slate-500 text-xs">None</span>}
        </div>
      ),
    },
    {
      label: 'Missing Skills',
      render: (c) => (
        <div className="flex flex-wrap">
          {(c.missingSkills || []).length > 0
            ? c.missingSkills.map((s, i) => <SkillTag key={i} skill={s} variant="missing" />)
            : <span className="text-emerald-400 text-xs font-bold">All matched!</span>}
        </div>
      ),
    },
    {
      label: 'AI Summary',
      render: (c) => <p className="text-slate-300 text-xs leading-relaxed">{c.summary || '—'}</p>,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Compare Candidates</h1>
          <p className="text-xs text-slate-400 font-medium mt-1">Side-by-side analysis of up to 3 candidates</p>
        </div>
        <button
          onClick={() => navigate('/analytics')}
          className="text-xs font-bold text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Analytics
        </button>
      </div>

      {/* Candidate Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <CandidateSelector
            key={i}
            label={`Candidate ${i + 1}${i === 0 || i === 1 ? ' *' : ' (optional)'}`}
            jobs={jobs}
            selectedApplicant={slots[i]}
            onSelect={(a) => {
              const next = [...slots];
              next[i] = a;
              setSlots(next);
              setCompareData(null);
            }}
          />
        ))}
      </div>

      {/* Compare Button */}
      <div className="flex justify-center">
        <button
          id="compare-btn"
          onClick={() => handleCompare(null)}
          disabled={selectedCount < 2 || isComparing}
          className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-500/20"
        >
          {isComparing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white" />
              Comparing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Compare {selectedCount} Candidate{selectedCount !== 1 ? 's' : ''}
            </>
          )}
        </button>
      </div>

      {/* Comparison Table */}
      {compareData && compareData.length >= 2 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="grid gap-px bg-slate-800" style={{ gridTemplateColumns: `200px repeat(${compareData.length}, 1fr)` }}>

            {/* Header Row */}
            <div className="bg-slate-900 px-4 py-4 flex items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Category</span>
            </div>
            {compareData.map((c, i) => (
              <div key={i} className="bg-slate-900 px-4 py-4 border-l border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-black text-sm shrink-0">
                    {c.name?.[0]}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{c.name}</div>
                    <div className="text-xs text-slate-400 truncate">{c.jobTitle}</div>
                  </div>
                </div>
              </div>
            ))}

            {/* Data Rows */}
            {rows.map((row, ri) => (
              <React.Fragment key={ri}>
                <div className="bg-slate-900/80 px-4 py-4 border-t border-slate-800 flex items-center">
                  <span className="text-xs font-bold text-slate-400">{row.label}</span>
                </div>
                {compareData.map((c, ci) => (
                  <div key={ci} className="bg-slate-900/80 px-4 py-4 border-t border-l border-slate-800">
                    {row.render(c)}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareApplicants;
