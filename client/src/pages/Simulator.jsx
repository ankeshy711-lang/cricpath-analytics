import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ScoreBoard from '../components/simulator/ScoreBoard';
import ShotSelector from '../components/simulator/ShotSelector';
import BallDisplay from '../components/simulator/BallDisplay';

const MATCH_TYPES = ['League', 'Final'];
const TEAM_SITUATIONS = ['Stable', 'Collapse'];

// ─── Post-innings Results Modal ─────────────
function ResultsModal({ result, onSave, onPlayAgain, saving }) {
  const { totalRuns, ballsFaced, impactScore, dismissalType, selectionProbabilities, matchType, teamSituation } = result;
  const sr = ballsFaced > 0 ? ((totalRuns / ballsFaced) * 100).toFixed(1) : '0.0';

  const levels = [
    { label: 'District',  pct: selectionProbabilities.district,  color: '#00FF87', emoji: '🏘️' },
    { label: 'State',     pct: selectionProbabilities.state,     color: '#9F67FF', emoji: '🗺️' },
    { label: 'IPL',       pct: selectionProbabilities.ipl,       color: '#EC4899', emoji: '💰' },
    { label: 'National',  pct: selectionProbabilities.national,  color: '#F59E0B', emoji: '🇮🇳' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(4,8,16,0.85)', backdropFilter: 'blur(10px)' }}>
      <div className="glass-card p-6 w-full max-w-md animate-slide-up space-y-5">
        {/* Header */}
        <div className="text-center">
          <div className="text-5xl mb-2">{dismissalType === 'Not Out' || dismissalType === 'Retired' ? '🏆' : '💀'}</div>
          <h2 className="text-xl font-black text-white">
            {dismissalType === 'Not Out' || dismissalType === 'Retired' ? 'Innings Complete!' : 'Dismissed!'}
          </h2>
          <p className="text-slate-400 text-sm">{matchType} · Team {teamSituation}</p>
        </div>

        {/* Score highlight */}
        <div className="text-center py-4 rounded-xl"
             style={{ background: 'rgba(0,255,135,0.05)', border: '1px solid rgba(0,255,135,0.15)' }}>
          <div className="text-6xl font-black gradient-text">{totalRuns}</div>
          <div className="text-slate-400 text-sm mt-1">
            off {ballsFaced} balls · SR {sr} · {dismissalType}
          </div>
        </div>

        {/* Impact Score */}
        <div className="flex items-center justify-between p-3 rounded-xl"
             style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <span className="text-slate-300 font-medium">⚡ Impact Score</span>
          <span className="font-black text-2xl" style={{ color: impactScore > 60 ? '#00FF87' : impactScore > 30 ? '#F59E0B' : '#EF4444' }}>
            {impactScore}<span className="text-sm text-slate-500">/100</span>
          </span>
        </div>

        {/* Selection probs */}
        <div className="space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Selection Probabilities</p>
          {levels.map(({ label, pct, color, emoji }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="text-sm w-20 text-slate-400">{emoji} {label}</span>
              <div className="flex-1 prob-meter-bar">
                <div className="prob-meter-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
              <span className="text-xs font-bold w-8 text-right" style={{ color }}>{pct}%</span>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-2">
          <button onClick={onPlayAgain} className="btn-ghost flex-1">
            🔄 Play Again
          </button>
          <button onClick={onSave} disabled={saving} className="btn-emerald flex-1">
            {saving ? '💾 Saving…' : '💾 Save Innings'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Setup Screen ────────────────────────────
function SetupScreen({ matchType, setMatchType, teamSituation, setTeamSituation, onStart }) {
  return (
    <div className="max-w-lg mx-auto animate-slide-up space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">
          🏏 <span className="gradient-text">Match Simulator</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Configure your match, face ball-by-ball challenges via real-time Socket.io engine
        </p>
      </div>

      <div className="glass-card p-6 space-y-6">
        {/* Match Type */}
        <div>
          <p className="text-sm font-semibold text-slate-300 mb-3">Match Type</p>
          <div className="grid grid-cols-2 gap-3">
            {MATCH_TYPES.map((t) => (
              <button
                key={t}
                id={`btn-match-${t.toLowerCase()}`}
                onClick={() => setMatchType(t)}
                className="p-4 rounded-xl text-center transition-all duration-200 font-semibold"
                style={{
                  background: matchType === t ? 'rgba(124,58,237,0.2)' : 'rgba(15,22,41,0.6)',
                  border: `2px solid ${matchType === t ? '#7C3AED' : 'rgba(124,58,237,0.2)'}`,
                  color: matchType === t ? '#A78BFA' : '#94A3B8',
                  transform: matchType === t ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {t === 'League' ? '🏏 League' : '🏆 Final'}
                <p className="text-xs font-normal mt-1 opacity-70">
                  {t === 'League' ? 'Standard pressure' : 'High-stakes match'}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Team Situation */}
        <div>
          <p className="text-sm font-semibold text-slate-300 mb-3">Team Situation</p>
          <div className="grid grid-cols-2 gap-3">
            {TEAM_SITUATIONS.map((s) => (
              <button
                key={s}
                id={`btn-situation-${s.toLowerCase()}`}
                onClick={() => setTeamSituation(s)}
                className="p-4 rounded-xl text-center transition-all duration-200 font-semibold"
                style={{
                  background: teamSituation === s
                    ? s === 'Stable' ? 'rgba(0,255,135,0.1)' : 'rgba(239,68,68,0.1)'
                    : 'rgba(15,22,41,0.6)',
                  border: `2px solid ${teamSituation === s
                    ? s === 'Stable' ? '#00FF87' : '#EF4444'
                    : 'rgba(124,58,237,0.2)'}`,
                  color: teamSituation === s
                    ? s === 'Stable' ? '#00FF87' : '#FCA5A5'
                    : '#94A3B8',
                  transform: teamSituation === s ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {s === 'Stable' ? '✅ Stable' : '🔥 Collapse'}
                <p className="text-xs font-normal mt-1 opacity-70">
                  {s === 'Stable' ? 'Normal pressure' : 'High pressure – wickets falling!'}
                </p>
              </button>
            ))}
          </div>
        </div>

        <button id="btn-start-innings" onClick={onStart} className="btn-emerald w-full text-base">
          🚀 Start Innings
        </button>
      </div>

      {/* Info tips */}
      <div className="glass-card p-4">
        <p className="text-xs text-slate-400 font-semibold mb-2 uppercase tracking-wider">How it works</p>
        <ul className="space-y-1.5 text-xs text-slate-500">
          <li>⚡ Your shots are sent via Socket.io to the backend engine</li>
          <li>🎲 Outcomes are calculated using weighted probabilities per situation</li>
          <li>📊 Impact Score grows with runs + strike rate under pressure</li>
          <li>💾 Save your innings to update your analytics dashboard</li>
        </ul>
      </div>
    </div>
  );
}

// ─── Main Simulator Page ─────────────────────
export default function Simulator() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const toast = useToast();
  const socketRef = useRef(null);

  // Setup state
  const [phase, setPhase] = useState('setup'); // setup | playing | done
  const [matchType, setMatchType] = useState('League');
  const [teamSituation, setTeamSituation] = useState('Stable');

  // Live game state
  const [score, setScore] = useState({ totalRuns: 0, ballsFaced: 0, impactScore: 0, pressure: 30 });
  const [ballLog, setBallLog] = useState([]);
  const [lastOutcome, setLastOutcome] = useState(null);
  const [shotDisabled, setShotDisabled] = useState(false);

  // Result state
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  // ── Connect socket ──
  const startInnings = useCallback(() => {
    setPhase('playing');
    setBallLog([]);
    setScore({ totalRuns: 0, ballsFaced: 0, impactScore: 0, pressure: teamSituation === 'Collapse' ? 60 : 30 });
    setLastOutcome(null);

    const socket = io('/', { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('joinRoom', { matchType, teamSituation });
    });

    socket.on('ballResult', (data) => {
      setScore({
        totalRuns: data.currentScore,
        ballsFaced: data.ballsFaced,
        impactScore: data.impactScore,
        pressure: data.pressure,
      });
      setLastOutcome(data.ball);
      setBallLog((prev) => [...prev, data.ball]);
      setShotDisabled(false);
    });

    socket.on('inningsOver', (data) => {
      setResult({ ...data });
      setPhase('done');
      socket.disconnect();
    });

    socket.on('connect_error', (err) => {
      console.error('Socket error:', err.message);
    });
  }, [matchType, teamSituation]);

  // ── Send shot to server ──
  const handleSelectShot = useCallback((shotType) => {
    if (!socketRef.current || shotDisabled) return;
    setShotDisabled(true);
    socketRef.current.emit('selectShot', { shotType });
  }, [shotDisabled]);

  // ── Manual end ──
  const handleEndInnings = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('endInnings');
    }
  }, []);

  // ── Save to DB ──
  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await api.post('/match/save', {
        matchType: result.matchType,
        teamSituation: result.teamSituation,
        totalRuns: result.totalRuns,
        ballsFaced: result.ballsFaced,
        dismissalType: result.dismissalType,
        impactScore: result.impactScore,
        ballByBall: result.ballLog,
        selectionProbabilities: result.selectionProbabilities,
      });
      // Refresh user career stats in context so Dashboard is up-to-date
      try {
        const { data } = await api.get('/user/me');
        refreshUser(data.user);
      } catch (_) { /* non-critical */ }
      toast.success('Innings saved! Dashboard updated. 🏏');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save innings');
      setSaving(false);
    }
  };

  // ── Play again ──
  const handlePlayAgain = () => {
    setPhase('setup');
    setResult(null);
    setBallLog([]);
    setLastOutcome(null);
    if (socketRef.current) socketRef.current.disconnect();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  return (
    <div className="page-wrapper">
      <div className="content-layer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Results Modal */}
        {phase === 'done' && result && (
          <ResultsModal
            result={result}
            onSave={handleSave}
            onPlayAgain={handlePlayAgain}
            saving={saving}
          />
        )}

        {/* Setup Screen */}
        {phase === 'setup' && (
          <SetupScreen
            matchType={matchType}
            setMatchType={setMatchType}
            teamSituation={teamSituation}
            setTeamSituation={setTeamSituation}
            onStart={startInnings}
          />
        )}

        {/* Playing Screen */}
        {phase === 'playing' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* Left: Scoreboard */}
            <div className="lg:col-span-1 space-y-4">
              <ScoreBoard
                totalRuns={score.totalRuns}
                ballsFaced={score.ballsFaced}
                impactScore={score.impactScore}
                pressure={score.pressure}
                matchType={matchType}
                teamSituation={teamSituation}
                lastOutcome={lastOutcome}
              />
              <button
                id="btn-end-innings"
                onClick={handleEndInnings}
                className="btn-ghost w-full text-sm"
              >
                🛑 Retire / End Innings
              </button>
            </div>

            {/* Right: Shot controls + ball log */}
            <div className="lg:col-span-2 space-y-4">
              <div className="glass-card p-5">
                <ShotSelector onSelectShot={handleSelectShot} disabled={shotDisabled} />
              </div>

              <div className="glass-card p-5">
                <BallDisplay ballLog={ballLog} />
              </div>


            </div>
          </div>
        )}
      </div>
    </div>
  );
}
