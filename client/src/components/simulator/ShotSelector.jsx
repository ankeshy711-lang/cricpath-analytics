import React from 'react';

const SHOTS = [
  { id: 'Defensive Block', emoji: '🛡️', label: 'Defend', desc: 'Safe, low risk' },
  { id: 'Drive',           emoji: '🏏', label: 'Drive',  desc: 'Balanced' },
  { id: 'Pull Shot',       emoji: '💥', label: 'Pull',   desc: 'Aggressive' },
  { id: 'Sweep',           emoji: '↩️', label: 'Sweep',  desc: 'Spin destroyer' },
  { id: 'Helicopter Shot', emoji: '🚁', label: 'Heli',   desc: 'High risk/reward' },
  { id: 'Slog',            emoji: '💣', label: 'Slog',   desc: 'All or nothing' },
];

export default function ShotSelector({ onSelectShot, disabled }) {
  return (
    <div>
      <p className="text-xs text-slate-400 mb-3 font-medium uppercase tracking-wider">
        Choose Your Shot
      </p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {SHOTS.map((shot) => (
          <button
            key={shot.id}
            id={`btn-shot-${shot.id.replace(/\s+/g, '-').toLowerCase()}`}
            onClick={() => onSelectShot(shot.id)}
            disabled={disabled}
            className="flex flex-col items-center gap-1 p-3 rounded-xl text-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(15,22,41,0.8)',
              border: '1px solid rgba(124,58,237,0.25)',
              cursor: disabled ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!disabled) {
                e.currentTarget.style.borderColor = 'rgba(0,255,135,0.5)';
                e.currentTarget.style.background = 'rgba(0,255,135,0.05)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(124,58,237,0.25)';
              e.currentTarget.style.background = 'rgba(15,22,41,0.8)';
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>{shot.emoji}</span>
            <span className="text-white font-semibold text-xs">{shot.label}</span>
            <span className="text-slate-500 text-xs hidden sm:block">{shot.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
