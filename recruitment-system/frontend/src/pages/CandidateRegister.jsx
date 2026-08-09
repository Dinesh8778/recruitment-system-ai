import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CandidateRegister = () => {
  const { registerCandidate } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setIsSubmitting(true);
    try {
      await registerCandidate(name, email, password);
      toast.success('Candidate profile created successfully! Please sign in.');
      navigate('/candidate/login');
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-72 w-72 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full space-y-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-8 shadow-2xl relative z-10">
        <div className="text-center font-semibold">
          <div className="mx-auto h-12 w-12 bg-gradient-to-tr from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center font-black text-xl text-slate-950 shadow-lg shadow-teal-500/20">
            AG
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white tracking-tight">Candidate Registration</h2>
          <p className="mt-2 text-xs text-slate-400">
            Create a profile to manage job applications, monitor AI feedback, and track hiring decisions.
          </p>
        </div>

        <form onSubmit={handleRegister} className="mt-8 space-y-6">
          <div className="rounded-md space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1.5">Full Name</label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1.5">Email Address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john.doe@example.com"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-widest mb-1.5">Password</label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-black rounded-lg text-slate-950 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-300 shadow-lg shadow-teal-500/10"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-950 border-t-transparent"></div>
                  <span>Creating Profile...</span>
                </div>
              ) : (
                'Register Now'
              )}
            </button>
          </div>
        </form>

        <div className="text-center font-medium mt-4">
          <span className="text-xs text-slate-400">Already registered? </span>
          <Link to="/candidate/login" className="text-xs text-teal-450 hover:underline hover:text-teal-400 font-bold">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CandidateRegister;
