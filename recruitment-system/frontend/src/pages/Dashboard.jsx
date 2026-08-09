import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHRStats } from '../api/applicants.api';
import StatCard from '../components/StatCard';
import AnalyticsChart from '../components/AnalyticsChart';
import ScoreBadge from '../components/ScoreBadge';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getHRStats();
        if (res.success) {
          setStats(res.data);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to sync dashboard statistics.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="font-semibold text-slate-400">Loading Dashboard Stats...</span>
        </div>
      </div>
    );
  }

  const {
    totalActiveJobs = 0,
    totalApplicants = 0,
    shortlisted = 0,
    avgScore = 0,
    applicantsByStatus = {},
    applicantsPerJob = [],
    recentApplicants = [],
  } = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">Recruitment Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">
          Real-time statistics covering candidate acquisitions, match rates, and active screenings.
        </p>
      </div>

      {/* Stats cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Openings" value={totalActiveJobs} description="Positions actively accepting resumes" color="blue" />
        <StatCard title="Total Candidates" value={totalApplicants} description="Total applications received" color="indigo" />
        <StatCard title="Shortlisted Profiles" value={shortlisted} description="Strong-matching candidate profiles" color="emerald" />
        <StatCard title="Avg Match Rating" value={`${avgScore}%`} description="Average candidate AI score" color="rose" />
      </div>

      {/* Recharts section */}
      <AnalyticsChart applicantsPerJob={applicantsPerJob} applicantsByStatus={applicantsByStatus} />

      {/* Recent applications table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-4 p-6">
        <div>
          <h3 className="text-lg font-bold text-white">Recent Submissions</h3>
          <p className="text-xs text-slate-400 mt-0.5">Summary of the latest registrations queue submissions.</p>
        </div>

        <div className="overflow-x-auto border border-slate-800/80 rounded-lg">
          <table className="min-w-full divide-y divide-slate-800">
            <thead className="bg-slate-950/60 text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Candidate</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Job Role</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">AI Score</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Date Applied</th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/10 text-sm text-slate-350">
              {recentApplicants.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500 italic">
                    No evaluations logged yet.
                  </td>
                </tr>
              ) : (
                recentApplicants.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-850/20 transition-all duration-200">
                    <td className="px-6 py-4 font-bold text-white whitespace-nowrap">{a.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400">{a.jobTitle}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <ScoreBadge score={a.aiScore} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-450">{formatDate(a.createdAt)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                      <Link
                        to={`/applicants/${a.id}`}
                        className="inline-flex px-3.5 py-1.5 font-bold rounded-lg text-emerald-400 border border-slate-700 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 transition-all duration-300 shadow-md"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
export { Dashboard };
