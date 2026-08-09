import React, { useEffect, useState } from 'react';
import { getJobs } from '../api/jobs.api';
import client from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CandidateJobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Apply Modal state
  const [selectedJob, setSelectedJob] = useState(null);
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const res = await getJobs('Active');
        if (res.success) {
          setJobs(res.data);
        }
      } catch (err) {
        toast.error('Failed to load active job postings.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleOpenApply = (job) => {
    setSelectedJob(job);
    setFullName(user?.name || '');
    setEmail(user?.email || '');
    setResumeFile(null);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !resumeFile || !selectedJob) {
      toast.error('Please fill in all fields and upload your resume.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', fullName.trim());
      formData.append('email', email.trim().toLowerCase());
      formData.append('resume', resumeFile);

      // Post application
      const res = await client.post(`/api/apply/${selectedJob.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        toast.success('Your application was submitted successfully! AI analysis is in progress.');
        setSelectedJob(null);
      } else {
        throw new Error(res.data.error || 'Failed to submit application.');
      }
    } catch (err) {
      toast.error(err.message || 'Error occurred while applying.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">Browse Open Positions</h1>
        <p className="text-sm text-slate-400 mt-1">
          Explore all active job listings. Apply to matching roles and get instant AI-powered mismatch screenings.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-500"></div>
          <span className="text-sm text-slate-450">Retrieving open roles...</span>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-12 text-center shadow-lg">
          <h3 className="text-base font-bold text-white mb-1">No Roles Available</h3>
          <p className="text-xs text-slate-450 max-w-sm mx-auto">
            Check back later! All hiring pipelines are currently closed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-slate-900 border border-slate-805 hover:border-slate-700/80 rounded-xl p-6 shadow-xl flex flex-col justify-between group transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-teal-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors leading-tight line-clamp-1">
                    {job.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-teal-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  {job.location}
                </p>

                <p className="text-xs text-slate-400 line-clamp-4 leading-relaxed">{job.description}</p>
                
                {/* Specific details */}
                <div className="pt-2 flex flex-wrap gap-1">
                  {job.requiredSkills.map((s, idx) => (
                    <span key={idx} className="bg-slate-950 font-bold border border-slate-800 text-[10px] text-slate-455 px-2 py-0.5 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Min Experience</span>
                  <span className="text-base font-black text-white">{job.minExperience}+ yrs</span>
                </div>

                <button
                  onClick={() => handleOpenApply(job)}
                  className="inline-flex px-4 py-2 font-bold rounded-lg text-teal-450 border border-teal-500/20 bg-teal-500/5 hover:bg-teal-500 hover:text-slate-950 transition-all duration-300 shadow-md text-xs cursor-pointer"
                >
                  Apply Here
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sliding Dialog Box / Modal for Job Application */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative">
            <div>
              <h3 className="text-xl font-black text-white">Apply for {selectedJob.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{selectedJob.location} • Min {selectedJob.minExperience} yrs exp</p>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-sm text-slate-205 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-sm text-slate-250 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1">Upload Resume (DOCX/PDF)</label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="w-full text-sm text-slate-400 file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-500/10 file:text-teal-400 hover:file:bg-teal-505/20 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 border border-slate-800 rounded-lg text-slate-400 hover:text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg text-xs font-black text-slate-950 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-slate-950 border-t-transparent"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateJobs;
