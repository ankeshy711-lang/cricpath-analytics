import React from 'react';

const OUTCOME_STYLES = {
  'WICKET':   { bg: 'rgba(239,68,68,0.2)', border: 'rgba(239,68,68,0.6)', text: '#FCA5A5', label: '💀 W' },
  'SIX!':     { bg: 'rgba(0,255,135,0.15)', border: 'rgba(0,255,135,0.5)', text: '#00FF87', label: '6' },
  'FOUR!':    { bg: 'rgba(124,58,237,0.2)', border: 'rgba(124,58,237,0.5)', text: '#A78BFA', label: '4' },
  'DOT':      { bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.3)', text: '#64748B', label: '•' },
};

const getOutcomeStyle = (outcome) => {
  if (OUTCOME_STYLES[outcome]) return OUTCOME_STYLES[outcome];
  const runs = parseInt(outcome);
  if (!isNaN(runs)) return {
    bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', text: '#FCD34D', label: String(runs)
  };
  return { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', text: '#94A3B8', label: '?' };
};

export default function BallDisplay({ ballLog }) {
  if (!ballLog || ballLog.length === 0) {
    return (
      <div className="text-center py-4 text-slate-500 text-sm">
        Balls will appear here as you play…
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-slate-500 mb-2 font-medium">Ball-by-Ball Log</p>
      <div className="flex flex-wrap gap-2">
        {ballLog.map((ball, idx) => {
          const style = getOutcomeStyle(ball.outcome);
          return (
            <div
              key={idx}
              title={`Ball ${ball.ballNumber}: ${ball.shotType} – ${ball.outcome}`}
              className="ball-badge animate-scale-in"
              style={{
                background: style.bg,
                border: `1px solid ${style.border}`,
                color: style.text,
                width: '36px',
                height: '36px',
                fontSize: '0.75rem',
              }}
            >
              {style.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
