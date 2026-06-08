import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RealMatch() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    matchDate: new Date().toISOString().split('T')[0],
    opponent: '',
    venue: '',
    matchType: 'League',
    teamSituation: 'Stable',
    totalRuns: '',
    ballsFaced: '',
    dismissalType: 'Caught',
    notes: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.totalRuns || !form.ballsFaced) {
      toast.error('Please enter runs and balls faced');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        totalRuns: parseInt(form.totalRuns, 10),
        ballsFaced: parseInt(form.ballsFaced, 10),
      };

      const { data } = await api.post('/match/real', payload);
      
      // Refresh user context so stats are updated
      const userRes = await api.get('/user/me');
      refreshUser(userRes.data.user);

      toast.success(`Match saved! Impact Score: ${data.match.impactScore}`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save match');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="content-layer max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="animate-slide-up mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            📝 <span className="gradient-text">Log Real Match</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Enter your official match stats to update your career profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Match Date</label>
              <input type="date" name="matchDate" value={form.matchDate} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Opponent</label>
              <input type="text" name="opponent" value={form.opponent} onChange={handleChange} className="input-field" placeholder="e.g. Mumbai CC" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Venue</label>
              <input type="text" name="venue" value={form.venue} onChange={handleChange} className="input-field" placeholder="e.g. Wankhede" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Match Type</label>
              <select name="matchType" value={form.matchType} onChange={handleChange} className="input-field">
                <option value="League">League</option>
                <option value="Final">Final</option>
                <option value="Tournament">Tournament</option>
                <option value="Friendly">Friendly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Team Situation</label>
              <select name="teamSituation" value={form.teamSituation} onChange={handleChange} className="input-field">
                <option value="Stable">Stable</option>
                <option value="Collapse">Collapse</option>
                <option value="Pressure">Pressure</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Dismissal</label>
              <select name="dismissalType" value={form.dismissalType} onChange={handleChange} className="input-field">
                <option value="Caught">Caught</option>
                <option value="Bowled">Bowled</option>
                <option value="LBW">LBW</option>
                <option value="Run Out">Run Out</option>
                <option value="Not Out">Not Out</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Runs Scored</label>
              <input type="number" name="totalRuns" value={form.totalRuns} onChange={handleChange} className="input-field text-2xl font-black text-center" placeholder="0" min="0" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Balls Faced</label>
              <input type="number" name="ballsFaced" value={form.ballsFaced} onChange={handleChange} className="input-field text-2xl font-black text-center" placeholder="0" min="0" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Notes (Optional)</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} className="input-field h-24 resize-none" placeholder="How did you play? Any key moments?"></textarea>
          </div>

          <button type="submit" disabled={loading} className="btn-emerald w-full py-3 text-lg">
            {loading ? 'Saving...' : 'Save Official Match'}
          </button>
        </form>
      </div>
    </div>
  );
}
