import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const STATUS_MESSAGES = {
  APPLIED: "Your application has been received. We will review it shortly.",
  UNDER_REVIEW: "Your application is currently being reviewed by our team.",
  SHORTLISTED: "Congratulations! You have been shortlisted. Our HR team will contact you soon.",
  REJECTED: "Thank you for your interest. After careful review, we have decided to move forward with other candidates. We encourage you to apply for future openings.",
  HIRED: "Congratulations! Welcome to the team. HR will be in touch with onboarding details."
};

const TrackApplication = () => {
  const { applicantId } = useParams();
  const [loading, setLoading] = useState(true);
  const [applicant, setApplicant] = useState(null);
  const [error, setError] = useState(null);

  // Read backend API URL fallback
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const API_URL = `${BASE_URL}/api`;

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`${API_URL}/track/${applicantId}`);
        if (response.data?.success) {
          setApplicant(response.data.data);
        } else {
          setError("Failed to fetch application status details.");
        }
      } catch (err) {
        console.error("Error fetching applicant status:", err);
        setError(err.response?.data?.error || "We could not find an application with the provided ID. Please verify the URL link and try again.");
      } finally {
        setLoading(false);
      }
    };

    if (applicantId) {
      fetchStatus();
    }
  }, [applicantId, API_URL]);

  // Determine helper parameters for progress metrics layout
  const getStatusStep = (status) => {
    switch (status) {
      case 'APPLIED':
        return 1;
      case 'UNDER_REVIEW':
        return 2;
      case 'SHORTLISTED':
        return 3;
      case 'HIRED':
        return 4;
      case 'REJECTED':
        return 3; // Terminal step
      default:
        return 1;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] bg-radial-gradient text-[#f3f4f6] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="text-center relative z-10">
          <div className="w-[50px] h-[50px] border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 font-medium tracking-wide">Retrieving application status...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#090d16] text-[#f3f4f6] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="max-w-md w-full bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-xl shadow-2xl relative z-10 text-center">
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-100 mb-2">Tracking Request Failed</h2>
          <p className="text-gray-400 leading-relaxed mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 hover:bg-blue-500 transition-colors text-white font-semibold py-3 px-6 rounded-lg cursor-pointer"
          >
            Retry Request
          </button>
        </div>
      </div>
    );
  }

  const currentStep = getStatusStep(applicant.status);
  const isRejected = applicant.status === 'REJECTED';
  const isHired = applicant.status === 'HIRED';

  // Step names helper
  const steps = [
    { label: 'Applied', desc: 'Resume submitted' },
    { label: 'Under Review', desc: 'AI & HR Evaluation' },
    { 
      label: isRejected ? 'Rejected' : isHired ? 'Shortlisted' : 'Shortlisted', 
      desc: isRejected ? 'Process Concluded' : isHired ? 'Hired' : 'Potential Match' 
    },
    ...(isHired ? [{ label: 'Hired', desc: 'Onboarding Setup' }] : [])
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-[#f3f4f6] flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background visual graphics */}
      <div className="absolute top-10 left-10 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-2xl w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl relative z-10">
        
        {/* Header Branding */}
        <div className="flex justify-between items-center border-b border-white/10 pb-6 mb-8">
          <div>
            <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              TALENTAI RECRUITMENT
            </h1>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest">Candidate Application Portal</p>
          </div>
          <span className="text-xs bg-white/10 text-gray-300 font-medium px-3 py-1.5 rounded-full border border-white/5">
            Public Access
          </span>
        </div>

        {/* Profile Card Summary */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-400 block mb-1">Candidate Name</span>
              <p className="text-lg font-bold text-gray-200">{applicant.candidateName}</p>
            </div>
            <div>
              <span className="text-xs text-gray-400 block mb-1">Applied Position</span>
              <p className="text-lg font-bold text-gray-200">{applicant.jobTitle}</p>
            </div>
            <div>
              <span className="text-xs text-gray-400 block mb-1">Submission Date</span>
              <p className="text-sm font-semibold text-gray-300">
                {new Date(applicant.appliedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-400 block mb-1">Current File Pipeline</span>
              <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1.5 rounded-full ${
                applicant.questionsGenerated 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 animate-pulse'
              }`}>
                {applicant.questionsGenerated ? 'AI Verification Active' : 'AI Processing Queue'}
              </span>
            </div>
          </div>
        </div>

        {/* Visual Progress Steps Bar */}
        <div className="mb-10 px-2">
          <h3 className="text-sm font-bold text-gray-300 mb-6 uppercase tracking-wider">Application Milestones</h3>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative">
            {/* Horizontal Line for MD+ screens */}
            <div className="hidden md:block absolute left-2 right-2 top-4 h-0.5 bg-white/10 -z-10">
              <div 
                className={`h-full transition-all duration-500 ${isRejected ? 'bg-red-500' : 'bg-blue-600'}`}
                style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
              ></div>
            </div>

            {steps.map((step, idx) => {
              const stepNumber = idx + 1;
              const isCompleted = stepNumber < currentStep;
              const isActive = stepNumber === currentStep;
              
              // Define colored node dots
              let dotBg = 'bg-[#151c2c] text-gray-500 border-white/10';
              if (isActive) {
                dotBg = isRejected 
                  ? 'bg-red-600 text-white ring-4 ring-red-500/20 border-red-500'
                  : isHired 
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-500/20 border-emerald-500'
                    : 'bg-blue-600 text-white ring-4 ring-blue-500/20 border-blue-500';
              } else if (isCompleted) {
                dotBg = isRejected ? 'bg-red-500/20 text-red-400 border-red-500/35' : 'bg-blue-600/20 text-blue-400 border-blue-500/35';
              }

              return (
                <div key={idx} className="flex md:flex-col items-center md:items-center w-full mb-6 md:mb-0 relative">
                  {/* Vertical connector line for Mobile screens */}
                  {idx < steps.length - 1 && (
                    <div className="md:hidden absolute left-4 top-8 bottom-0 w-0.5 bg-white/10 -z-10">
                      <div className={`w-full h-full ${stepNumber < currentStep ? (isRejected ? 'bg-red-500' : 'bg-blue-600') : 'bg-transparent'}`}></div>
                    </div>
                  )}

                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-sm ${dotBg} transition-all duration-300 md:mb-3`}>
                    {isCompleted ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : stepNumber}
                  </div>

                  <div className="ml-4 md:ml-0 text-left md:text-center">
                    <p className={`font-bold text-sm ${isActive ? 'text-white' : isCompleted ? 'text-gray-300' : 'text-gray-500'}`}>
                      {step.label}
                    </p>
                    <p className="text-[11px] text-gray-400">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Status Explanation Message */}
        <div className={`border rounded-xl p-5 ${
          isRejected 
            ? 'bg-red-500/5 border-red-500/20 text-red-100'
            : isHired 
              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-100'
              : 'bg-blue-500/5 border-blue-500/20 text-blue-100'
        }`}>
          <div className="flex gap-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              isRejected ? 'bg-red-500/10 text-red-400' : isHired ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
            }`}>
              {isRejected ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-1">Status Message</h4>
              <p className="text-sm leading-relaxed opacity-90">{STATUS_MESSAGES[applicant.status] || "We are currently evaluating your submission."}</p>
            </div>
          </div>
        </div>

        {/* Footer info text */}
        <p className="text-center text-[10px] text-gray-500 mt-8 leading-relaxed">
          The information presented here is updated live. Please save this application tracking URL if you wish to review progress details at a later time.
        </p>

      </div>
    </div>
  );
};

export default TrackApplication;
