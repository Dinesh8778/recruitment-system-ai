import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import CreateJob from './pages/CreateJob';
import JobDetail from './pages/JobDetail';
import ApplicantProfile from './pages/ApplicantProfile';
import TrackApplication from './pages/TrackApplication';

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

              {/* Public Application Tracking Portal */}
              <Route path="/track/:applicantId" element={<TrackApplication />} />

              {/* Protected HR Recruiter Workspace Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Navigate to="/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs"
                element={
                  <ProtectedRoute>
                    <Jobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/create"
                element={
                  <ProtectedRoute>
                    <CreateJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/:id"
                element={
                  <ProtectedRoute>
                    <JobDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicants/:id"
                element={
                  <ProtectedRoute>
                    <ApplicantProfile />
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
