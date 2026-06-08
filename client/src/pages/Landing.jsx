import React from 'react';
import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '🏏',
    title: 'Real-time Simulator',
    desc: 'Face ball-by-ball challenges with 6 shot types. Every outcome is calculated server-side via Socket.io for fairness.',
    color: '#00FF87',
  },
  {
    icon: '📊',
    title: 'Deep Analytics',
    desc: 'Track your Impact Score trend, dismissal patterns, and compare your strike rate across League vs Finals.',
    color: '#7C3AED',
  },
  {
    icon: '🤖',
    title: 'AI Scout Report',
    desc: 'Get a personalized coaching report streamed in real-time by Claude AI — your personal elite cricket scout.',
    color: '#EC4899',
  },
  {
    icon: '🎯',
    title: 'Selection Predictor',
    desc: 'See your AI-computed probability of being selected at District, State, IPL, and National levels.',
    color: '#F59E0B',
  },
];

const STATS = [
  { value: '6', label: 'Shot Types' },
  { value: '24', label: 'Probability Tables' },
  { value: '4', label: 'Selection Levels' },
  { value: 'AI', label: 'Powered by Claude' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">

      {/* ─── Hero ─────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 py-24 overflow-hidden">
        {/* Extra hero orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div style={{ position:'absolute', top:'10%', left:'20%', width:'300px', height:'300px', borderRadius:'50%', background:'#7C3AED', filter:'blur(120px)', opacity:0.08 }} />
          <div style={{ position:'absolute', bottom:'15%', right:'15%', width:'250px', height:'250px', borderRadius:'50%', background:'#00FF87', filter:'blur(100px)', opacity:0.07 }} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-semibold"
               style={{ background:'rgba(0,255,135,0.1)', border:'1px solid rgba(0,255,135,0.25)', color:'#00FF87' }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI-Powered Cricket Analytics Platform
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight mb-6">
            Your Path to<br />
            <span className="gradient-text">Cricket Greatness</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Simulate matches ball-by-ball, track your analytics, and get AI-powered coaching
            to maximise your selection chances at every level.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" id="hero-cta-register" className="btn-emerald text-base px-8 py-3 no-underline">
              🚀 Start For Free
            </Link>
            <Link to="/login" id="hero-cta-login" className="btn-ghost text-base px-8 py-3 no-underline">
              Sign In →
            </Link>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative z-10 mt-20 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-black gradient-text">{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ─────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Everything You Need to Get <span className="gradient-text-brand">Selected</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              A complete performance ecosystem — from practice simulation to elite AI analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {FEATURES.map(({ icon, title, desc, color }) => (
              <div key={title} className="glass-card glass-card-hover p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                     style={{ background: `${color}18`, border: `1px solid ${color}33` }}>
                  {icon}
                </div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-white mb-4">How CricPath Works</h2>
          </div>

          <div className="space-y-6">
            {[
              { step: '01', title: 'Create Your Account', desc: 'Sign up free in seconds. No credit card required.', color: '#00FF87' },
              { step: '02', title: 'Simulate a Match', desc: 'Choose match type and pressure situation, then face the ball-by-ball simulator.', color: '#7C3AED' },
              { step: '03', title: 'Save & Track', desc: 'Your innings is saved to MongoDB — impact score, dismissal type, and selection probabilities all recorded.', color: '#EC4899' },
              { step: '04', title: 'Get AI Coached', desc: 'Trigger your AI Scout report. Claude analyses your full career and streams personalised advice.', color: '#F59E0B' },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="glass-card p-6 flex items-start gap-5">
                <div className="text-3xl font-black flex-shrink-0" style={{ color, opacity: 0.6 }}>{step}</div>
                <div>
                  <h3 className="font-bold text-white mb-1">{title}</h3>
                  <p className="text-slate-400 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ───────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="gradient-border">
            <div className="glass-card p-10 space-y-6">
              <div className="text-5xl">🏆</div>
              <h2 className="text-3xl font-black text-white">
                Ready to Start Your<br />
                <span className="gradient-text">Selection Journey?</span>
              </h2>
              <p className="text-slate-400">
                Join CricPath and let AI guide you to your cricket potential.
              </p>
              <Link to="/register" id="footer-cta-register" className="btn-primary text-base px-10 py-3 no-underline inline-flex">
                <span>🚀 Get Started Free</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ───────────────────────────── */}
      <footer className="py-8 border-t text-center text-slate-600 text-sm"
              style={{ borderColor: 'rgba(124,58,237,0.1)' }}>
        <p>🏏 CricPath – AI-Powered Cricket Analytics SaaS</p>
        <p className="mt-1">Built with MERN + Socket.io + Claude AI</p>
      </footer>
    </div>
  );
}
