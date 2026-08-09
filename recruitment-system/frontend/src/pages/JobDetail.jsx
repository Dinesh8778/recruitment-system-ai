import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getJobDetail, updateJobStatus } from '../api/jobs.api';
import { getApplicantsList, updateApplicantStatus } from '../api/applicants.api';
import { exportJobCSV } from '../api/analytics.api';
import StatusBadge from '../components/StatusBadge';
import ApplicantFilters from '../components/ApplicantFilters';
import CandidateTable from '../components/CandidateTable';
import toast from 'react-hot-toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [isLoadingJob, setIsLoadingJob] = useState(true);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState(true);

  // Filters State
  const [status, setStatus] = useState('All');
  const [minScore, setMinScore] = useState(0);
  const [search, setSearch] = useState('');

  // Pagination
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Compare & Export State
  const [selectedIds, setSelectedIds] = useState([]);
  const [isExporting, setIsExporting] = useState(false);

  const toggleSelect = (applicantId) => {
    setSelectedIds((prev) =>
      prev.includes(applicantId)
        ? prev.filter((x) => x !== applicantId)
        : prev.length < 3 ? [...prev, applicantId] : prev
    );
  };

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await getJobDetail(id);
        if (res.success) {
          setJob(res.data);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to retrieve job details.');
      } finally {
        setIsLoadingJob(false);
      }
    };
    fetchJob();
  }, [id]);

  useEffect(() => {
    const fetchApplicants = async () => {
      setIsLoadingApplicants(true);
      try {
        const res = await getApplicantsList(id, {
          status,
          minScore: minScore || undefined,
          search: search || undefined,
          page,
          limit: 20,
        });
        if (res.success) {
          setApplicants(res.data);
          setTotal(res.total || 0);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to fetch applicants list.');
      } finally {
        setIsLoadingApplicants(false);
      }
    };
    fetchApplicants();
  }, [id, status, minScore, search, page]);

  const handleStatusChange = async (applicantId, newStatus) => {
    const previousApplicants = [...applicants];
    setApplicants(
      applicants.map((a) => (a.id === applicantId ? { ...a, status: newStatus } : a))
    );
    try {
      const res = await updateApplicantStatus(applicantId, newStatus);
      if (res.success) {
        toast.success(`Applicant status updated to ${newStatus}.`);
      } else {
        throw new Error('Update failed');
      }
    } catch (err) {
      setApplicants(previousApplicants);
      toast.error(err.message || 'Failed to update applicant status.');
    }
  };

  const handleExportCSV = async () => {
    if (!job) return;
    setIsExporting(true);
    try {
      await exportJobCSV(id, job.title);
      toast.success('CSV exported successfully!');
    } catch {
      toast.error('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCompareSelected = () => {
    if (selectedIds.length < 2) return toast.error('Select at least 2 candidates to compare.');
    navigate(`/compare?ids=${selectedIds.join(',')}`);
  };

  const handleToggleJobStatus = async () => {
    if (!job) return;
    const nextStatus = job.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      const res = await updateJobStatus(job.id, nextStatus);
      if (res.success) {
        setJob({ ...job, status: nextStatus });
        toast.success(`Job recruitment pipeline ${nextStatus === 'CLOSED' ? 'closed' : 'reopened'} successfully.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update job status.');
    }
  };

  if (isLoadingJob) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="font-semibold text-slate-400">Syncing job detail stats...</span>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Job Opening Not Found</h2>
        <Link to="/jobs" className="text-sm font-bold text-emerald-400 hover:underline">
          Return to open positions list
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <Link to="/jobs" className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-white transition-colors">
        <svg className="w-4 h-4 mr-1 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Back to Jobs
      </Link>

      {/* Top Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white leading-tight tracking-tight">{job.title}</h1>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <span>{job.location}</span>
              <span className="text-slate-650 font-bold">•</span>
              <span>Min Experience: {job.minExperience} Years</span>
            </p>
          </div>
          <button
            onClick={handleToggleJobStatus}
            className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all duration-300 shadow-md cursor-pointer ${
              job.status === 'ACTIVE'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500 hover:text-white'
                : 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950'
            }`}
          >
            {job.status === 'ACTIVE' ? 'Close Position' : 'Reopen Position'}
          </button>
        </div>

        {/* Skill tags */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Required Skills</h4>
          <div className="flex flex-wrap gap-2">
            {job.requiredSkills.map((s, idx) => (
              <span key={idx} className="bg-slate-950 border border-slate-850 px-3 py-1 rounded-full text-xs font-bold text-indigo-400">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2 pt-4 border-t border-slate-800/80">
          <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Job Description</h4>
          <p className="text-xs text-slate-300 leading-relaxed max-w-4xl whitespace-pre-wrap">{job.description}</p>
        </div>
      </div>

      {/* Filters */}
      <ApplicantFilters
        status={status}
        setStatus={setStatus}
        minScore={minScore}
        setMinScore={setMinScore}
        search={search}
        setSearch={setSearch}
      />

      {/* Candidates Listing */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white">Applicants Listing</h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold">{total} Candidate(s)</span>
            {selectedIds.length >= 2 && (
              <button
                onClick={handleCompareSelected}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-lg text-xs font-bold hover:bg-indigo-500/20 transition-all"
              >
                Compare {selectedIds.length} Selected
              </button>
            )}
            <button
              id="export-csv-jobdetail"
              onClick={handleExportCSV}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold hover:bg-emerald-500/20 disabled:opacity-50 transition-all"
            >
              {isExporting ? 'Exporting...' : '↓ Export CSV'}
            </button>
          </div>
        </div>

        {isLoadingApplicants ? (
          <div className="flex flex-col items-center py-20 gap-4 bg-slate-900 border border-slate-800 rounded-xl">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500"></div>
            <span className="text-sm text-slate-450">Loading applicant listings...</span>
          </div>
        ) : (
          <>
            {applicants.length > 0 && (
              <p className="text-xs text-slate-500 font-medium">
                Tick checkboxes to select up to 3 candidates for side-by-side comparison.
              </p>
            )}
            <div className="space-y-2">
              {applicants.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="pt-4">
                    <input
                      type="checkbox"
                      id={`sel-${a.id}`}
                      checked={selectedIds.includes(a.id)}
                      onChange={() => toggleSelect(a.id)}
                      disabled={!selectedIds.includes(a.id) && selectedIds.length >= 3}
                      className="w-4 h-4 accent-indigo-500 cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <CandidateTable applicants={[a]} onStatusChange={handleStatusChange} />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {total > 20 && (
              <div className="flex items-center justify-between pt-4">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 border border-slate-800 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs font-bold cursor-pointer text-slate-350 transition-all"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-500 font-bold font-medium">
                  Page {page} of {Math.ceil(total / 20)}
                </span>
                <button
                  disabled={page >= Math.ceil(total / 20)}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 border border-slate-800 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs font-bold cursor-pointer text-slate-350 transition-all"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobDetail;
export { JobDetail };
