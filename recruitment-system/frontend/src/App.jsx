import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import HRRegister from './pages/HRRegister';
import CandidateLogin from './pages/CandidateLogin';
import CandidateRegister from './pages/CandidateRegister';
import CandidateDashboard from './pages/CandidateDashboard';
import CandidateJobs from './pages/CandidateJobs';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import CreateJob from './pages/CreateJob';
import JobDetail from './pages/JobDetail';
import ApplicantProfile from './pages/ApplicantProfile';
import TrackApplication from './pages/TrackApplication';
import Analytics from './pages/Analytics';
import CompareApplicants from './pages/CompareApplicants';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Authentications Route */}
              <Route path="/login" element={<Login />} />
              <Route path="/hr/register" element={<HRRegister />} />
              <Route path="/candidate/login" element={<CandidateLogin />} />
              <Route path="/candidate/register" element={<CandidateRegister />} />

              {/* Public Application Tracking Portal */}
              <Route path="/track/:applicantId" element={<TrackApplication />} />

              {/* Protected Candidate Workspace Routes */}
              <Route
                path="/candidate/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['CANDIDATE']}>
                    <CandidateDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/candidate/jobs"
                element={
                  <ProtectedRoute allowedRoles={['CANDIDATE']}>
                    <CandidateJobs />
                  </ProtectedRoute>
                }
              />

              {/* Protected HR Recruiter Workspace Routes */}
              <Route
                path="/"
                element={<Navigate to="/candidate/login" replace />}
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <Jobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/create"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <CreateJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/:id"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <JobDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicants/:id"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <ApplicantProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <Analytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/compare"
                element={
                  <ProtectedRoute allowedRoles={['HR']}>
                    <CompareApplicants />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all Routing Redirection */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {/* Notifications overlays configuration */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#090d16',
                color: '#fff',
                border: '1px solid #1e293b',
              },
            }}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
