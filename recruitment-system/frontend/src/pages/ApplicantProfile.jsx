import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getApplicantDetail, updateApplicantStatus, addApplicantNote } from '../api/applicants.api';
import StatusDropdown from '../components/StatusDropdown';
import ScoreBadge from '../components/ScoreBadge';
import QuestionsList from '../components/QuestionsList';
import NotesList from '../components/NotesList';
import toast from 'react-hot-toast';

const ApplicantProfile = () => {
  const { id } = useParams();
  const [applicant, setApplicant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch candidate details
  const fetchDetail = async (showError = true) => {
    try {
      const res = await getApplicantDetail(id);
      if (res.success) {
        setApplicant(res.data);
      }
    } catch (err) {
      if (showError) {
        toast.error(err.message || 'Failed to retrieve candidate profile.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  // Polling loop for active queue analysis checks
  useEffect(() => {
    let intervalId;
    if (applicant && !applicant.questionsGenerated && applicant.aiScore === null) {
      intervalId = setInterval(async () => {
        try {
          const res = await getApplicantDetail(id);
          if (res.success) {
            setApplicant(res.data);
            if (res.data.questionsGenerated) {
              clearInterval(intervalId);
              toast.success('AI resume analysis finished!');
            }
          }
        } catch (e) {
          console.warn('Silent polling fail:', e);
        }
      }, 5000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [id, applicant]);

  // Handle status update
  const handleStatusChange = async (newStatus) => {
    if (!applicant) return;
    const previous = { ...applicant };

    setApplicant({
      ...applicant,
      status: newStatus,
    });

    try {
      const res = await updateApplicantStatus(id, newStatus);
      if (res.success) {
        toast.success(`Candidate status updated to ${newStatus}.`);
        fetchDetail(false); // Refresh audit tracking state list
      } else {
        throw new Error('Patch error');
      }
    } catch (err) {
      setApplicant(previous);
      toast.error(err.message || 'Failed to update candidate status.');
    }
  };

  // Handle HR Note logging
  const handleAddNote = async (content) => {
    try {
      const res = await addApplicantNote(id, content);
      if (res.success) {
        setApplicant((prev) => ({
          ...prev,
          notes: [res.data, ...(prev.notes || [])],
        }));
        toast.success('Evaluation note added.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to add evaluation note.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="font-semibold text-slate-400">Loading Candidate Profile...</span>
        </div>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Candidate Not Found</h2>
        <Link to="/jobs" className="text-sm font-bold text-emerald-450 hover:underline">
          Return to Positions
        </Link>
      </div>
    );
  }

  // Display status indicator when candidate is undergoing analysis queue operations
  const isProcessing = !applicant.questionsGenerated && applicant.aiScore === null;

  const downloadUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/${applicant.resumeFile}`;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <Link
        to={applicant.jobId ? `/jobs/${applicant.jobId}` : '/jobs'}
        className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-white transition-colors"
      >
        <svg
          className="w-4 h-4 mr-1 animate-pulse"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Back to Applicants
      </Link>

      {isProcessing ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center shadow-2xl flex flex-col items-center justify-center gap-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-500/20 border-t-emerald-500"></div>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-white">AI Analysis in Progress</h2>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              We are parsing this candidate's resume and evaluating experience match configurations. Please wait, page will refresh dynamically.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section 1 — Candidate Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 h-28 w-28 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-4">
                  <h1 className="text-2xl font-black text-white leading-none tracking-tight">{applicant.name}</h1>
                  <ScoreBadge score={applicant.aiScore} />
                </div>
                <div className="text-xs text-slate-400 font-semibold space-y-1">
                  <p className="flex items-center gap-1.5">
                    <span className="text-slate-500">Email:</span>
                    <span className="text-slate-200">{applicant.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="text-slate-500">Applied For:</span>
                    <span className="text-slate-200">{applicant.job?.title || 'Open Position'}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="text-slate-500">Submitted on:</span>
                    <span>{formatDate(applicant.createdAt)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusDropdown currentStatus={applicant.status} onChange={handleStatusChange} />
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-4 py-2 border border-slate-750 bg-slate-800 hover:bg-slate-700 text-slate-250 text-xs font-bold rounded-lg cursor-pointer transition-all duration-300 shadow-md inline-flex items-center gap-1.5"
                >
                  <svg
                    className="w-4 h-4 animate-bounce"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    ></path>
                  </svg>
                  Download File
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Section 2 — AI Analysis details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">AI Evaluation Summary</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Evaluation summary based on matching criteria metrics.</p>
                </div>

                {/* Score & recommendation metrics panel */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-950/40 border border-slate-805/60 rounded-xl p-4 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Fit Assessment</span>
                    <span
                      className={`text-base font-black tracking-wide block mt-1 ${
                        applicant.aiRecommendation === 'Shortlist' ? 'text-emerald-400' : 'text-rose-450'
                      }`}
                    >
                      {applicant.aiRecommendation || 'Unclear'}
                    </span>
                  </div>

                  <div className="bg-slate-950/40 border border-slate-805/60 rounded-xl p-4 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">AI Confidence</span>
                    <span className="text-base font-black text-white block mt-1">
                      {applicant.analysis?.confidence || 100}%
                    </span>
                  </div>

                  <div className="bg-slate-950/40 border border-slate-805/60 rounded-xl p-4 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Experience (Est.)</span>
                    <span className="text-base font-black text-white block mt-1">
                      {applicant.aiSummary && applicant.aiSummary.includes('processing failed')
                        ? 'N/A'
                        : `${applicant.job?.minExperience || 0}+ Years`}
                    </span>
                  </div>
                </div>

                {/* Match & Missing Skills tags panel */}
                <div className="space-y-4 pt-4 border-t border-slate-800/60">
                  <div className="space-y-2">
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Matched Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {applicant.matchedSkills && applicant.matchedSkills.length > 0 ? (
                        applicant.matchedSkills.map((s, idx) => (
                          <span
                            key={idx}
                            className="bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-bold rounded-full text-emerald-400"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">No matched skills identified.</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Missing Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {applicant.missingSkills && applicant.missingSkills.length > 0 ? (
                        applicant.missingSkills.map((s, idx) => (
                          <span
                            key={idx}
                            className="bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-xs font-bold rounded-full text-rose-455"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">None. Candidate has all required skills.</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Summary block */}
                <div className="space-y-2 pt-4 border-t border-slate-805/40">
                  <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Candidate Analysis Remarks</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{applicant.aiSummary || 'No summary text generated.'}</p>
                </div>

                {/* Red Flags warnings list */}
                {applicant.analysis?.redFlags && JSON.parse(applicant.analysis.rawResponse).redFlags?.length > 0 && (
                  <div className="bg-rose-950/10 border border-rose-900/30 rounded-xl p-4 space-y-2 mt-4">
                    <h5 className="text-[10px] uppercase font-bold text-rose-400 tracking-widest flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                      </svg>
                      Attention Needed (Red Flags)
                    </h5>
                    <ul className="list-disc list-inside text-xs text-rose-300 space-y-1">
                      {JSON.parse(applicant.analysis.rawResponse).redFlags.map((flag, idx) => (
                        <li key={idx} className="leading-relaxed">{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Section 3 — Tailored questions */}
              <QuestionsList questions={applicant.questions} />
            </div>

            {/* Section 4 & 5 — HR Notes & Audit logs panels */}
            <div className="space-y-6">
              {/* HR Notes panel */}
              <NotesList notes={applicant.notes} onAddNote={handleAddNote} />

              {/* Section 5 — Audit logs trails */}
              <div className="bg-slate-900 border border-slate-805 rounded-xl p-6 shadow-xl space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Status Traces</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Audit log records of changes to status.</p>
                </div>

                <div className="overflow-hidden border border-slate-800/80 rounded-lg">
                  <div className="overflow-y-auto max-h-[250px] pr-1">
                    <table className="min-w-full divide-y divide-slate-800">
                      <thead className="bg-slate-950/60 text-slate-400">
                        <tr>
                          <th className="px-3 py-3 text-left text-[10px] font-bold uppercase tracking-wider">Change</th>
                          <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/10 text-xs text-slate-350">
                        {!applicant.auditLogs || applicant.auditLogs.length === 0 ? (
                          <tr>
                            <td colSpan="2" className="px-3 py-4 text-center text-slate-550 italic">
                              No history records.
                            </td>
                          </tr>
                        ) : (
                          applicant.auditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-850/40">
                              <td className="px-3 py-3">
                                <span className="font-medium text-slate-202 block leading-snug">
                                  {log.action === 'APPLICANT_APPLIED'
                                    ? 'Candidacy submitted'
                                    : `Changed: ${log.oldValue || 'None'} → ${log.newValue}`}
                                </span>
                                <span className="text-[10px] text-slate-500 font-bold block mt-0.5">
                                  by {log.hr?.name || 'Candidate'}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-right text-slate-450 whitespace-nowrap font-medium">
                                {formatDate(log.createdAt)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantProfile;
export { ApplicantProfile };
