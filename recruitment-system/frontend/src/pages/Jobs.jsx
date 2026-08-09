import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, updateJobStatus } from '../api/jobs.api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const res = await getJobs(statusFilter);
        if (res.success) {
          setJobs(res.data);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to retrieve jobs list.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, [statusFilter]);

  const handleToggleStatus = async (jobId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      const res = await updateJobStatus(jobId, nextStatus);
      if (res.success) {
        setJobs(jobs.map((j) => (j.id === jobId ? { ...j, status: nextStatus } : j)));
        toast.success(`Job status updated to ${nextStatus}.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update job status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header and Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Active Openings</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage positions, monitor active candidate count, and configure matches.
          </p>
        </div>
        <Link
          to="/jobs/create"
          className="inline-flex items-center justify-center px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-sm font-bold rounded-lg cursor-pointer transition-all duration-300 shadow-md"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Post New Role
        </Link>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex border-b border-slate-800/80 pb-px">
        {['All', 'Active', 'Closed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 border-b-2 text-sm font-semibold transition-all duration-300 cursor-pointer ${
              statusFilter === tab
                ? 'border-emerald-500 text-white font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab} Roles
          </button>
        ))}
      </div>

      {/* Grid List */}
      {isLoading ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="text-sm text-slate-450">Loading job postings...</span>
        </div>
      ) : (() => {
        const filteredJobs = jobs.filter((job) => {
          if (statusFilter === 'All') return true;
          return job.status === statusFilter.toUpperCase();
        });

        return filteredJobs.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-12 text-center shadow-lg">
          <svg
            className="w-12 h-12 text-slate-600 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            ></path>
          </svg>
          <h3 className="text-base font-bold text-white mb-1">No Jobs Found</h3>
          <p className="text-xs text-slate-450 max-w-sm mx-auto">
            There are no job postings under the chosen filter category. Click "Post New Role" to create one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => {
            const appCount = job._count?.applicants || 0;
            return (
              <div
                key={job.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-xl p-6 shadow-xl flex flex-col justify-between group transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>

                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors leading-tight line-clamp-1">
                      {job.title}
                    </h3>
                    <StatusBadge status={job.status} />
                  </div>

                  <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                    <svg
                      className="w-3.5 h-3.5 text-slate-500 animate-pulse"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      ></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    {job.location}
                  </p>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{job.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Applicants</span>
                    <span className="text-base font-black text-white">{appCount}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleToggleStatus(job.id, job.status);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        job.status === 'ACTIVE'
                          ? 'border-rose-500/20 bg-rose-500/5 hover:bg-rose-500 hover:text-white text-rose-400'
                          : 'border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500 hover:text-slate-950 text-emerald-450'
                      }`}
                    >
                      {job.status === 'ACTIVE' ? 'Close' : 'Reopen'}
                    </button>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="inline-flex px-4 py-1.5 font-bold rounded-lg text-emerald-450 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500 hover:text-slate-950 transition-all duration-300 shadow-md text-xs cursor-pointer"
                    >
                      View Applicants
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
      })()}
    </div>
  );
};

export default Jobs;
export { Jobs };
