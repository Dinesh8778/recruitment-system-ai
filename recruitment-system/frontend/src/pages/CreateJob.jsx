import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob } from '../api/jobs.api';
import toast from 'react-hot-toast';

const CreateJob = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [minExperience, setMinExperience] = useState(0);
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleAddSkill = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = skillInput.trim();
      if (!val) return;
      if (skills.includes(val)) {
        setSkillInput('');
        return;
      }
      setSkills([...skills, val]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (tag) => {
    setSkills(skills.filter((s) => s !== tag));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!title.trim()) {
      return toast.error('Job Title is required.');
    }
    if (description.trim().length < 50) {
      return toast.error('Job description must be at least 50 characters long.');
    }
    if (skills.length === 0) {
      return toast.error('Add at least one required skill.');
    }
    if (minExperience < 0) {
      return toast.error('Minimum experience cannot be negative.');
    }
    if (!location.trim()) {
      return toast.error('Location is required.');
    }

    setIsSubmitting(true);
    try {
      const res = await createJob({
        title: title.trim(),
        description: description.trim(),
        requiredSkills: skills,
        minExperience: parseInt(minExperience, 10),
        location: location.trim(),
        status: 'ACTIVE',
      });

      if (res.success) {
        toast.success('Job posting created successfully.');
        navigate('/jobs');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create job posting.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">Create Job Opening</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure credentials, descriptions, skills requirements, and experience bounds.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Job Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Fullstack Engineer (React/Node)"
              className="w-full bg-slate-950 border border-slate-805 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Location</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. San Francisco, CA (Hybrid)"
              className="w-full bg-slate-950 border border-slate-805 rounded-lg px-3 py-2 text-sm text-slate-205 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          {/* Min Experience */}
          <div>
            <label className="block text-[10px] font-bold text-slate-404 uppercase tracking-widest mb-1.5">Min Experience (Years)</label>
            <input
              type="number"
              min="0"
              required
              value={minExperience}
              onChange={(e) => setMinExperience(parseInt(e.target.value, 10))}
              className="w-full bg-slate-950 border border-slate-805 rounded-lg px-3 py-2 text-sm text-slate-205 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          {/* Required Skills (Tag Input) */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Required Skills</label>
            <div className="space-y-3">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleAddSkill}
                placeholder="Type skill and press ENTER..."
                className="w-full bg-slate-950 border border-slate-805 rounded-lg px-3 py-2 text-sm text-slate-205 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              />
              {/* Skill Tags List */}
              <div className="flex flex-wrap gap-2">
                {skills.length === 0 ? (
                  <span className="text-xs text-slate-500 italic">No skills added yet. Add at least one.</span>
                ) : (
                  skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-slate-950 border border-slate-800 rounded-full text-indigo-400 hover:border-rose-500/30 hover:text-rose-400 transition-all duration-200"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(s)}
                        className="text-slate-500 hover:text-rose-500 font-bold focus:outline-none cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Job Description</label>
            <textarea
              required
              rows="6"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of the roles and responsibilities (min 50 characters)..."
              className="w-full bg-slate-950 border border-slate-805 rounded-lg p-3 text-sm text-slate-205 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            ></textarea>
            <div className="flex justify-between mt-1 text-[10px] font-bold">
              <span className={description.trim().length >= 50 ? 'text-emerald-500' : 'text-slate-500'}>
                Character count: {description.trim().length}
              </span>
              <span className="text-slate-500">Min required: 50</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end pt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="px-4 py-2 border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-300 text-xs font-bold rounded-lg cursor-pointer transition-all duration-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition-all duration-300 shadow-md"
          >
            {isSubmitting ? 'Posting Role...' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;
export { CreateJob };
