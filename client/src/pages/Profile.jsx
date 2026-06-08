import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function StatRow({ label, value, color = '#E2E8F0' }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="font-bold text-sm" style={{ color }}>{value}</span>
    </div>
  );
}

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const stats = user?.careerStats || {};
  const overallSR = stats.totalBalls > 0
    ? ((stats.totalRuns / stats.totalBalls) * 100).toFixed(1)
    : '0.0';
  const overallAvg = stats.totalWickets > 0
    ? (stats.totalRuns / stats.totalWickets).toFixed(2)
    : stats.totalRuns || 0;
  const leagueSR = stats.leagueBalls > 0
    ? ((stats.leagueRuns / stats.leagueBalls) * 100).toFixed(1)
    : '0.0';
  const finalSR = stats.finalBalls > 0
    ? ((stats.finalRuns / stats.finalBalls) * 100).toFixed(1)
    : '0.0';

  const handleSaveName = async () => {
    if (!name.trim() || name.trim() === user.name) {
      setEditMode(false);
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch('/user/profile', { name: name.trim() });
      refreshUser(data.user);
      toast.success('Profile updated successfully!');
      setEditMode(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="content-layer max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="animate-slide-up">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            👤 <span className="gradient-text">Your Profile</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage your account and view your full career record</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Identity card */}
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card p-6 text-center space-y-4">
              {/* Avatar */}
              <div
                className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-3xl font-black text-white"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>

              {/* Name edit */}
              {editMode ? (
                <div className="space-y-2">
                  <input
                    id="profile-name-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field text-center"
                    placeholder="Your name"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setEditMode(false)}
                            className="btn-ghost text-xs flex-1 py-1.5 px-3">Cancel</button>
                    <button onClick={handleSaveName} disabled={saving}
                            className="btn-primary text-xs flex-1 py-1.5 px-3">
                      <span>{saving ? 'Saving…' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-black text-white">{user?.name}</h2>
                  <p className="text-slate-500 text-sm mt-0.5">{user?.email}</p>
                  <button
                    id="btn-edit-name"
                    onClick={() => setEditMode(true)}
                    className="mt-3 btn-ghost text-xs px-4 py-1.5"
                  >
                    ✏️ Edit Name
                  </button>
                </div>
              )}

              <div className="pt-2 border-t border-white/5">
                <p className="text-slate-600 text-xs">
                  Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Danger zone */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Account</h3>
              <button
                id="btn-profile-logout"
                onClick={handleLogout}
                className="w-full py-2 px-4 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.25)',
                  color: '#FCA5A5',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
              >
                🚪 Sign Out
              </button>
            </div>
          </div>

          {/* Right: Career stats */}
          <div className="lg:col-span-2 space-y-4">
            {/* Overview cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Matches', value: stats.totalMatches || 0, color: '#9F67FF' },
                { label: 'Total Runs', value: stats.totalRuns || 0, color: '#00FF87' },
                { label: 'High Score', value: stats.highScore || 0, color: '#F59E0B' },
                { label: 'Dismissals', value: stats.totalWickets || 0, color: '#EF4444' },
              ].map(({ label, value, color }) => (
                <div key={label} className="glass-card p-4 text-center">
                  <div className="text-2xl font-black" style={{ color }}>{value}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Full career stats */}
            <div className="glass-card p-6">
              <h3 className="font-bold text-white mb-4">📊 Full Career Statistics</h3>
              <div className="space-y-0">
                <StatRow label="Batting Average"    value={overallAvg}             color="#00FF87" />
                <StatRow label="Overall Strike Rate" value={overallSR}              color="#9F67FF" />
                <StatRow label="League Matches"      value={stats.leagueMatches||0} color="#A78BFA" />
                <StatRow label="League Runs"         value={stats.leagueRuns||0}    color="#A78BFA" />
                <StatRow label="League Strike Rate"  value={leagueSR}               color="#A78BFA" />
                <StatRow label="Final Matches"       value={stats.finalMatches||0}  color="#F9A8D4" />
                <StatRow label="Final Runs"          value={stats.finalRuns||0}     color="#F9A8D4" />
                <StatRow label="Final Strike Rate"   value={finalSR}                color="#F9A8D4" />
                <StatRow label="Total Balls Faced"   value={stats.totalBalls||0}    />
              </div>
            </div>

            {/* Achievement badges */}
            <div className="glass-card p-6">
              <h3 className="font-bold text-white mb-4">🏅 Milestones</h3>
              <div className="flex flex-wrap gap-3">
                {[
                  { condition: stats.totalRuns >= 100, badge: '💯 Century Club', color: '#F59E0B' },
                  { condition: stats.totalRuns >= 500, badge: '🔥 500 Runs', color: '#EC4899' },
                  { condition: stats.totalMatches >= 10, badge: '🏏 Veteran (10 matches)', color: '#00FF87' },
                  { condition: stats.finalMatches >= 3, badge: '🏆 Finals Specialist', color: '#7C3AED' },
                  { condition: parseFloat(overallSR) >= 150, badge: '⚡ Powerhouse SR 150+', color: '#00FF87' },
                  { condition: stats.highScore >= 50, badge: '🌟 Half Century+', color: '#F59E0B' },
                ].map(({ condition, badge, color }) =>
                  condition ? (
                    <div key={badge} className="px-3 py-1.5 rounded-full text-xs font-semibold"
                         style={{ background: `${color}18`, color, border: `1px solid ${color}33` }}>
                      {badge}
                    </div>
                  ) : null
                )}
                {stats.totalMatches === 0 && (
                  <p className="text-slate-500 text-sm">Play matches to earn milestones! 🎯</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
