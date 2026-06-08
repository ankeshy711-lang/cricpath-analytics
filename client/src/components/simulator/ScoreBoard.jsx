import React from 'react';

function StatPill({ label, value, color = '#00FF87' }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-slate-500 text-xs uppercase tracking-wider">{label}</span>
      <span className="font-bold text-lg" style={{ color }}>{value}</span>
    </div>
  );
}

export default function ScoreBoard({
  totalRuns = 0,
  ballsFaced = 0,
  impactScore = 0,
  pressure = 0,
  matchType = 'League',
  teamSituation = 'Stable',
  lastOutcome = null,
}) {
  const strikeRate = ballsFaced > 0
    ? ((totalRuns / ballsFaced) * 100).toFixed(1)
    : '0.0';

  const pressureColor = pressure > 70 ? '#EF4444' : pressure > 40 ? '#F59E0B' : '#00FF87';
  const impactColor = impactScore > 60 ? '#00FF87' : impactScore > 30 ? '#F59E0B' : '#EF4444';

  return (
    <div className="glass-card p-5 space-y-4">
      {/* Match context badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{ background: 'rgba(124,58,237,0.2)', color: '#A78BFA', border: '1px solid rgba(124,58,237,0.3)' }}>
          {matchType}
        </span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold`}
              style={{
                background: teamSituation === 'Collapse' ? 'rgba(239,68,68,0.15)' : 'rgba(0,255,135,0.1)',
                color:      teamSituation === 'Collapse' ? '#FCA5A5' : '#00FF87',
                border:     `1px solid ${teamSituation === 'Collapse' ? 'rgba(239,68,68,0.3)' : 'rgba(0,255,135,0.2)'}`,
              }}>
          Team: {teamSituation}
        </span>
      </div>

      {/* Main score */}
      <div className="text-center">
        <div className="text-6xl font-black gradient-text score-animate" key={totalRuns}>
          {totalRuns}
        </div>
        <div className="text-slate-400 text-sm mt-1">
          off <span className="text-white font-semibold">{ballsFaced}</span> ball{ballsFaced !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Last outcome flash */}
      {lastOutcome && (
        <div className="text-center py-2 rounded-xl animate-slide-up"
             style={{
               background: lastOutcome.outcome === 'WICKET'
                 ? 'rgba(239,68,68,0.15)' : lastOutcome.outcome === 'SIX!'
                 ? 'rgba(0,255,135,0.12)' : lastOutcome.outcome === 'FOUR!'
                 ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.04)',
               border: '1px solid rgba(255,255,255,0.08)',
             }}>
          <p className="font-bold text-white">{lastOutcome.shotType}</p>
          <p className="text-sm font-semibold mt-0.5" style={{
            color: lastOutcome.outcome === 'WICKET' ? '#FCA5A5'
                 : lastOutcome.outcome === 'SIX!'   ? '#00FF87'
                 : lastOutcome.outcome === 'FOUR!'  ? '#A78BFA'
                 : '#94A3B8',
          }}>
            {lastOutcome.outcome}
          </p>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
        <StatPill label="Strike Rate" value={strikeRate} color="#9F67FF" />
        <StatPill label="Impact"      value={impactScore} color={impactColor} />
        <StatPill label="Pressure"    value={`${pressure}%`} color={pressureColor} />
      </div>

      {/* Impact bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Impact Score</span>
          <span>{impactScore}/100</span>
        </div>
        <div className="prob-meter-bar">
          <div
            className="prob-meter-fill"
            style={{
              width: `${impactScore}%`,
              background: `linear-gradient(90deg, ${impactColor}, ${impactColor}99)`,
            }}
          />
        </div>
      </div>

      {/* Pressure bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Pressure Index</span>
          <span>{pressure}%</span>
        </div>
        <div className="prob-meter-bar">
          <div
            className="prob-meter-fill"
            style={{
              width: `${pressure}%`,
              background: `linear-gradient(90deg, ${pressureColor}, ${pressureColor}99)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
