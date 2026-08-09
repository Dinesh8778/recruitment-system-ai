import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCandidateApplications, updateCandidateProfile } from '../api/auth.api';
import toast from 'react-hot-toast';

const CandidateDashboard = () => {
  const { user, logout } = useAuth();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editSkills, setEditSkills] = useState(user?.skills?.join(', ') || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await getCandidateApplications();
        if (res.success) {
          setApplications(res.data);
        }
      } catch (err) {
        toast.error('Failed to load job applications.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const skillsArray = editSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await updateCandidateProfile({
        name: editName,
        skills: skillsArray,
      });

      if (res.success) {
        toast.success('Profile updated successfully.');
        setIsEditing(false);
        // Refresh local storage and state by updating user object properties
        user.name = res.data.name;
        user.skills = res.data.skills;
        localStorage.setItem('user', JSON.stringify(user));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'HIRED':
        return 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20';
      case 'SHORTLISTED':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
      case 'UNDER_REVIEW':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'REJECTED':
        return 'bg-rose-500/10 text-rose-450 border-rose-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[50vh] text-teal-400">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mb-4"></div>
        <span className="text-slate-450 font-bold">Retrieving Candidate Workspace...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-905 to-slate-900 border border-slate-800/80 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 h-48 w-48 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Welcome, {user?.name || 'Applicant'}!
            </h1>
            <span className="text-xs uppercase bg-teal-500/15 border border-teal-500/30 text-teal-400 font-extrabold px-2.5 py-0.5 rounded-full">
              Candidate Workspace
            </span>
          </div>
          <p className="mt-2 text-slate-400 font-medium">
            Monitor the status of your applications and keep your career skills profile fresh.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/candidate/jobs"
            className="px-5 py-2.5 rounded-lg text-sm font-black bg-teal-500 hover:bg-teal-450 text-slate-950 shadow-md shadow-teal-500/10 cursor-pointer transition-all duration-300"
          >
            Apply for New Positions
          </Link>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2.5 rounded-lg text-xs font-bold border border-slate-700 bg-slate-950/80 text-slate-350 hover:bg-slate-900 transition-colors"
          >
            {isEditing ? 'Cancel Edit' : 'Edit Skills'}
          </button>
        </div>
      </div>

      {/* Editing Panel Form */}
      {isEditing && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-lg backdrop-blur-lg">
          <h2 className="text-lg font-black text-white mb-4">Edit Profile Skills</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
            <div>
              <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1.5 flex justify-between">
                <span>Personal Skills (Comma separated)</span>
                <span className="text-slate-500 normal-case">e.g. React, JavaScript, Node.js</span>
              </label>
              <input
                type="text"
                value={editSkills}
                onChange={(e) => setEditSkills(e.target.value)}
                placeholder="React, TypeScript, CSS"
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              />
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-lg text-xs font-black text-slate-950 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500"
            >
              {isSaving ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Statistics and Skills display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadowrelative overflow-hidden">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-slate-450 border-b border-slate-800 pb-3 mb-4">
            My Identification Profile
          </h2>
          <div className="space-y-3 font-semibold text-sm">
            <div>
              <span className="text-slate-500 block text-xs">Registered Name</span>
              <span className="text-slate-200">{user?.name}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">Email Endpoint</span>
              <span className="text-slate-200">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">Resume Uploaded</span>
              <span className="text-slate-350 italic">
                {user?.resumeFile ? 'Resume file active' : 'None uploaded (Upload when applying)'}
              </span>
            </div>
          </div>
        </div>

        {/* Skillset list card */}
        <div className="md:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-slate-450 border-b border-slate-800 pb-3 mb-4">
            My Registered Skills Matrix
          </h2>
          <div className="flex flex-wrap gap-2">
            {user?.skills && user.skills.length > 0 ? (
              user.skills.map((skill, i) => (
                <span
                  key={i}
                  className="px-3 py-1 text-xs font-bold bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-lg"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 italic">No skills cataloged. Click "Edit Skills" to add the matches.</span>
            )}
          </div>
        </div>
      </div>

      {/* Applications Tracking Workspace */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
        <h2 className="text-lg font-black text-white mb-6 border-b border-slate-800 pb-4">
          All Application Progress ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-slate-500 text-sm mb-4">You have not submitted any job applications yet.</div>
            <Link
              to="/candidate/jobs"
              className="px-4 py-2 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg text-xs font-bold transition-all"
            >
              Browse Roles Now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                  <th className="pb-3 pr-4">Target Position</th>
                  <th className="pb-3 pr-4">Location</th>
                  <th className="pb-3 pr-4">Submission Date</th>
                  <th className="pb-3 pr-4">Progress Status</th>
                  <th className="pb-3 pr-4 text-center">AI Rating</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-sm font-semibold text-slate-300">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 pr-4">
                      <div className="font-extrabold text-white">{app.job?.title || 'Unknown Job'}</div>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="text-xs text-slate-400">{app.job?.location || 'Remote'}</span>
                    </td>
                    <td className="py-4 pr-4 text-xs text-slate-405">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`inline-block px-2.5 py-1 text-[10px] uppercase font-extrabold border rounded-md ${getStatusStyle(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-center">
                      {app.aiScore !== null ? (
                        <div className="inline-flex items-center gap-1">
                          <span className="text-teal-400 font-extrabold">{app.aiScore}/100</span>
                          <span className="text-[10px] text-slate-500">({app.aiRecommendation})</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Processing...</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        to={`/track/${app.id}`}
                        className="inline-block px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950/40 text-slate-300 hover:border-slate-500 hover:text-white text-xs font-bold transition-all shadow"
                      >
                        Track Status
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;
