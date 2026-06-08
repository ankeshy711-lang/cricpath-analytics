import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-sm">
      <p className="font-semibold text-white mb-1">{label}</p>
      <p style={{ color: '#00FF87' }}>Impact: <strong>{payload[0]?.value}</strong></p>
      {payload[0]?.payload?.runs !== undefined && (
        <p style={{ color: '#9F67FF' }}>Runs: <strong>{payload[0].payload.runs}</strong></p>
      )}
      {payload[0]?.payload?.matchType && (
        <p className="text-slate-400 text-xs mt-1">{payload[0].payload.matchType}</p>
      )}
    </div>
  );
};

export default function ImpactTrendChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-500">
        <span className="text-3xl mb-2">📈</span>
        <p className="text-sm">Play matches to see your impact trend</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="impactGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#00FF87" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#00FF87" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="match" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={50} stroke="rgba(124,58,237,0.3)" strokeDasharray="4 4" />
        <Area
          type="monotone"
          dataKey="impactScore"
          stroke="#00FF87"
          strokeWidth={2.5}
          fill="url(#impactGrad)"
          dot={{ fill: '#00FF87', r: 4, strokeWidth: 2, stroke: '#040810' }}
          activeDot={{ r: 6, fill: '#00FF87', stroke: '#fff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
