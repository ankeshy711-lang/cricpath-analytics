import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ImpactTrendChart from '../components/charts/ImpactTrendChart';
import DismissalPieChart from '../components/charts/DismissalPieChart';
import StrikeRateBarChart from '../components/charts/StrikeRateBarChart';
import AIScoutPanel from '../components/AIScoutPanel';

// ─── Stat Card ────────────────────────────────
function StatCard({ icon, label, value, sub, color = '#00FF87' }) {
  return (
    <div className="glass-card glass-card-hover p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-black text-3xl" style={{ color }}>{value}</div>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

// ─── Selection Probability Meter ─────────────
function SelectionMeter({ label, pct, color, emoji }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span>{emoji}</span>
          <span className="text-sm font-medium text-slate-300">{label}</span>
        </div>
        <span className="font-bold text-sm" style={{ color }}>{pct}%</span>
      </div>
      <div className="prob-meter-bar">
        <div className="prob-meter-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}88)` }} />
      </div>
    </div>
  );
}

// ─── Chart Card ──────────────────────────────
function ChartCard({ title, subtitle, children }) {
  return (
    <div className="glass-card p-5">
      <h3 className="font-bold text-white text-sm">{title}</h3>
      {subtitle && <p className="text-slate-500 text-xs mb-3">{subtitle}</p>}
      {children}
    </div>
  );
}

// ─── Skeleton Card ─────────────────────────────
function SkeletonCard({ height = 'h-48' }) {
  return (
    <div className="glass-card p-5 animate-pulse">
      <div className="h-4 w-32 rounded mb-3" style={{ background: 'rgba(255,255,255,0.06)' }} />
      <div className={`${height} rounded-xl`} style={{ background: 'rgba(255,255,255,0.04)' }} />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('real');

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/analytics/dashboard?source=${source}`);
        setData(res.data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [source, toast]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="content-layer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <div className="h-8 w-64 rounded animate-pulse" style={{ background:'rgba(255,255,255,0.06)' }} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} height="h-16" />)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} height="h-48" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card p-8 text-center max-w-md space-y-4">
          <div className="text-4xl">🏏</div>
          <h3 className="text-white font-bold">No data yet</h3>
          <p className="text-slate-400 text-sm">Play your first match in the Simulator to populate your dashboard!</p>
          <Link to="/simulator" className="btn-emerald inline-flex no-underline">🚀 Go to Simulator</Link>
        </div>
      </div>
    );
  }

  const { careerStats, impactTrend, dismissalData, strikeRateComparison, selectionProbabilities } = data;

  const selectionLevels = [
    { label: 'District',  pct: parseFloat(selectionProbabilities.district),  color: '#00FF87', emoji: '🏘️' },
    { label: 'State',     pct: parseFloat(selectionProbabilities.state),     color: '#9F67FF', emoji: '🗺️' },
    { label: 'IPL',       pct: parseFloat(selectionProbabilities.ipl),       color: '#EC4899', emoji: '💰' },
    { label: 'National',  pct: parseFloat(selectionProbabilities.national),  color: '#F59E0B', emoji: '🇮🇳' },
  ];

  return (
    <div className="page-wrapper">
      <div className="content-layer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header + Quick Actions */}
        <div className="flex items-center justify-between flex-wrap gap-4 animate-slide-up">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Here's your performance analytics and selection prediction
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="glass-card flex p-1 rounded-lg">
              {['real', 'simulated', 'all'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSource(s)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-all"
                  style={{
                    background: source === s ? 'rgba(0,255,135,0.15)' : 'transparent',
                    color: source === s ? '#00FF87' : '#64748B',
                  }}
                >
                  {s === 'real' ? 'Official Stats' : s === 'simulated' ? 'Simulator' : 'Combined'}
                </button>
              ))}
            </div>
            <Link to="/simulator" id="dashboard-play-btn" className="btn-emerald no-underline text-sm">
              🏏 Play Match
            </Link>
          </div>
        </div>

        {/* Career Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
          <StatCard icon="🏏" label="Total Runs"    value={careerStats.totalRuns}   sub="career total" color="#00FF87" />
          <StatCard icon="📊" label="Matches"       value={careerStats.totalMatches} sub="played" color="#9F67FF" />
          <StatCard icon="⚡" label="Strike Rate"   value={careerStats.overallStrikeRate} sub="all formats" color="#EC4899" />
          <StatCard icon="🏆" label="High Score"    value={careerStats.highScore}   sub="best innings" color="#F59E0B" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ChartCard title="📈 Impact Score Trend" subtitle="Last 10 innings">
            <ImpactTrendChart data={impactTrend} />
          </ChartCard>
          <ChartCard title="🥧 Dismissal Types" subtitle="How you get out">
            <DismissalPieChart data={dismissalData} />
          </ChartCard>
          <ChartCard title="📊 Strike Rate Comparison" subtitle="League vs Finals">
            <StrikeRateBarChart data={strikeRateComparison} />
          </ChartCard>
        </div>

        {/* Selection Probability Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                🎯 <span className="gradient-text-brand">AI Selection Probabilities</span>
              </h2>
              <p className="text-slate-400 text-xs mt-1">Based on your recent performance data</p>
            </div>
            {careerStats.totalMatches === 0 ? (
              <div className="py-6 text-center text-slate-500">
                <p className="text-sm">Play some matches in the Simulator to see your selection probabilities!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectionLevels.map((level) => (
                  <SelectionMeter key={level.label} {...level} />
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">📋 Career Summary</h2>
            <div className="space-y-3">
              {[
                { label: 'Batting Average', value: careerStats.overallAverage, color: '#00FF87' },
                { label: 'League Matches',  value: user?.careerStats?.leagueMatches || 0, color: '#9F67FF' },
                { label: 'Final Matches',   value: user?.careerStats?.finalMatches || 0, color: '#EC4899' },
                { label: 'Times Dismissed', value: user?.careerStats?.totalWickets || 0, color: '#F59E0B' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400 text-sm">{label}</span>
                  <span className="font-bold" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Scout Panel */}
        <AIScoutPanel />

      </div>
    </div>
  );
}
