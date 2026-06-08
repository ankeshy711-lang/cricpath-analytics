import React, { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const DISMISSAL_COLORS = {
  Bowled:    { bg: 'rgba(239,68,68,0.1)',   text: '#FCA5A5',  border: 'rgba(239,68,68,0.25)' },
  Caught:    { bg: 'rgba(245,158,11,0.1)', text: '#FCD34D',  border: 'rgba(245,158,11,0.25)' },
  'Run Out': { bg: 'rgba(251,146,60,0.1)', text: '#FDBA74',  border: 'rgba(251,146,60,0.25)' },
  LBW:       { bg: 'rgba(168,85,247,0.1)', text: '#D8B4FE',  border: 'rgba(168,85,247,0.25)' },
  Retired:   { bg: 'rgba(0,255,135,0.08)', text: '#00FF87',  border: 'rgba(0,255,135,0.2)' },
  'Not Out': { bg: 'rgba(0,255,135,0.08)', text: '#00FF87',  border: 'rgba(0,255,135,0.2)' },
};

const MATCH_TYPE_COLORS = {
  League: { bg: 'rgba(124,58,237,0.15)', text: '#A78BFA', border: 'rgba(124,58,237,0.3)' },
  Final:  { bg: 'rgba(236,72,153,0.12)', text: '#F9A8D4', border: 'rgba(236,72,153,0.3)' },
};

function MatchCard({ match, index }) {
  const sr = match.ballsFaced > 0
    ? ((match.totalRuns / match.ballsFaced) * 100).toFixed(1)
    : '0.0';

  const dismissal = DISMISSAL_COLORS[match.dismissalType] || DISMISSAL_COLORS['Not Out'];
  const mType     = MATCH_TYPE_COLORS[match.matchType]    || MATCH_TYPE_COLORS.League;
  const impactColor = match.impactScore > 60 ? '#00FF87'
    : match.impactScore > 30 ? '#F59E0B' : '#EF4444';

  const date = new Date(match.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <div
      className="glass-card glass-card-hover p-5 animate-slide-up"
      style={{ animationDelay: `${Math.min(index * 0.06, 0.5)}s` }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ background: mType.bg, color: mType.text, border: `1px solid ${mType.border}` }}>
            {match.matchType}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: match.teamSituation === 'Collapse' ? 'rgba(239,68,68,0.1)' : 'rgba(0,255,135,0.08)',
                  color:      match.teamSituation === 'Collapse' ? '#FCA5A5' : '#00FF87',
                  border:     `1px solid ${match.teamSituation === 'Collapse' ? 'rgba(239,68,68,0.25)' : 'rgba(0,255,135,0.2)'}`,
                }}>
            {match.teamSituation}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: match.dataSource === 'real' ? 'rgba(56,189,248,0.1)' : 'rgba(251,146,60,0.1)',
                  color:      match.dataSource === 'real' ? '#38BDF8' : '#FDBA74',
                  border:     `1px solid ${match.dataSource === 'real' ? 'rgba(56,189,248,0.3)' : 'rgba(251,146,60,0.3)'}`,
                }}>
            {match.dataSource === 'real' ? '🏏 Real' : '🎮 Sim'}
          </span>
        </div>
        <span className="text-slate-500 text-xs flex-shrink-0">{date}</span>
      </div>

      {/* Score */}
      <div className="flex items-end gap-3 mb-4">
        <div className="text-4xl font-black gradient-text">{match.totalRuns}</div>
        <div className="pb-0.5 text-slate-400 text-sm">
          off <strong className="text-white">{match.ballsFaced}</strong> balls
          <span className="mx-1.5 text-slate-600">·</span>
          SR <strong className="text-white">{sr}</strong>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="rounded-lg p-2.5 text-center"
             style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="text-xs text-slate-500">Impact</div>
          <div className="font-bold text-sm" style={{ color: impactColor }}>{match.impactScore}</div>
        </div>
        <div className="rounded-lg p-2.5 text-center col-span-2"
             style={{ background: dismissal.bg, border: `1px solid ${dismissal.border}` }}>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Dismissal</div>
          <div className="font-bold text-xs" style={{ color: dismissal.text }}>{match.dismissalType}</div>
        </div>
      </div>

      {/* Selection probs mini */}
      {match.selectionProbabilities && (
        <div className="space-y-1.5">
          {[
            { label: 'District', pct: Number(match.selectionProbabilities.district) || 0, color: '#00FF87' },
            { label: 'State',    pct: Number(match.selectionProbabilities.state)    || 0, color: '#9F67FF' },
          ].map(({ label, pct, color }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-slate-500 text-xs w-14">{label}</span>
              <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-full rounded-full transition-all duration-700"
                     style={{ width: `${pct}%`, background: color }} />
              </div>
              <span className="text-xs font-semibold w-8 text-right" style={{ color }}>{pct}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
      style={{
        background: active ? 'rgba(0,255,135,0.15)' : 'rgba(255,255,255,0.04)',
        border: `1px solid ${active ? 'rgba(0,255,135,0.4)' : 'rgba(255,255,255,0.1)'}`,
        color: active ? '#00FF87' : '#64748B',
      }}
    >
      {label}
    </button>
  );
}

export default function History() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const toast = useToast();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/analytics/history?source=all');
        setMatches(res.data.matches || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load match history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // BUGFIX: use useMemo (not useCallback returning fn) so it recomputes on filter/sort change
  const displayedMatches = useMemo(() => {
    let list = [...matches];
    if (filter === 'League' || filter === 'Final')
      list = list.filter((m) => m.matchType === filter);
    if (filter === 'Stable' || filter === 'Collapse')
      list = list.filter((m) => m.teamSituation === filter);
    if (filter === 'Real' || filter === 'Simulated')
      list = list.filter((m) => m.dataSource === filter.toLowerCase());
    if (sortBy === 'runs')   list.sort((a, b) => b.totalRuns - a.totalRuns);
    if (sortBy === 'impact') list.sort((a, b) => b.impactScore - a.impactScore);
    if (sortBy === 'date')   list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [matches, filter, sortBy]);

  return (
    <div className="page-wrapper">
      <div className="content-layer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="animate-slide-up">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            📋 <span className="gradient-text">Match History</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            All your saved innings — {matches.length} total
          </p>
        </div>

        {/* Filters & Sort */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold mr-1">Filter:</span>
          {['All', 'Real', 'Simulated', 'League', 'Final', 'Stable', 'Collapse'].map((f) => (
            <FilterPill key={f} label={f} active={filter === f} onClick={() => setFilter(f)} />
          ))}
          <div className="flex-1" />
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Sort:</span>
          <select
            id="history-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }}
          >
            <option value="date">Latest First</option>
            <option value="runs">Most Runs</option>
            <option value="impact">Highest Impact</option>
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card p-5 space-y-3 animate-pulse">
                <div className="h-4 w-24 rounded" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <div className="h-10 w-16 rounded" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <div className="h-3 w-full rounded" style={{ background: 'rgba(255,255,255,0.03)' }} />
                <div className="h-3 w-3/4 rounded" style={{ background: 'rgba(255,255,255,0.03)' }} />
              </div>
            ))}
          </div>
        ) : displayedMatches.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-white font-bold text-lg mb-2">
              {matches.length === 0 ? 'No matches yet' : 'No matches match this filter'}
            </h3>
            <p className="text-slate-400 text-sm">
              {matches.length === 0
                ? 'Head to the Simulator to play your first innings!'
                : 'Try clearing the filter to see more matches.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedMatches.map((match, idx) => (
              <MatchCard key={match._id} match={match} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
