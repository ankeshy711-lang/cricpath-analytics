import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-sm">
      <p className="font-semibold text-white mb-1">{label}</p>
      <p style={{ color: '#7C3AED' }}>Strike Rate: <strong>{payload[0]?.value}</strong></p>
    </div>
  );
};

const COLORS = { League: '#7C3AED', Finals: '#EC4899' };

export default function StrikeRateBarChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-500">
        <span className="text-3xl mb-2">📊</span>
        <p className="text-sm">Play both League and Final matches to compare</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="leagueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#7C3AED" stopOpacity={1} />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="finalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#EC4899" stopOpacity={1} />
            <stop offset="100%" stopColor="#EC4899" stopOpacity={0.5} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="type" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="strikeRate" radius={[8, 8, 0, 0]} maxBarSize={60}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.type === 'League' ? 'url(#leagueGrad)' : 'url(#finalGrad)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
