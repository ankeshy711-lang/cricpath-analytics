import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const StrengthBar = () => {
    const len = form.password.length;
    const strength = len === 0 ? 0 : len < 6 ? 1 : len < 10 ? 2 : 3;
    const colors = ['transparent', '#EF4444', '#F59E0B', '#00FF87'];
    const labels = ['', 'Weak', 'Fair', 'Strong'];
    return form.password.length > 0 ? (
      <div className="mt-1.5 space-y-1">
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300"
                 style={{ background: i <= strength ? colors[strength] : 'rgba(255,255,255,0.1)' }} />
          ))}
        </div>
        <p className="text-xs" style={{ color: colors[strength] }}>{labels[strength]}</p>
      </div>
    ) : null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl"
               style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
            🏏
          </div>
          <h1 className="text-3xl font-black gradient-text">CricPath</h1>
          <p className="text-slate-400 text-sm mt-1">Begin your selection journey</p>
        </div>

        <div className="gradient-border">
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold text-white mb-1">Create account</h2>
            <p className="text-slate-400 text-sm mb-6">It's free. No credit card required.</p>

            {error && (
              <div className="mb-4 p-3 rounded-xl text-sm"
                   style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input id="reg-name" name="name" type="text" required autoComplete="name"
                       value={form.name} onChange={handleChange} placeholder="Virat Kohli"
                       className="input-field" />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Email address
                </label>
                <input id="reg-email" name="email" type="email" required autoComplete="email"
                       value={form.email} onChange={handleChange} placeholder="you@example.com"
                       className="input-field" />
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input id="reg-password" name="password" type="password" required
                       value={form.password} onChange={handleChange} placeholder="Min. 6 characters"
                       className="input-field" />
                <StrengthBar />
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <input id="reg-confirm" name="confirmPassword" type="password" required
                       value={form.confirmPassword} onChange={handleChange} placeholder="••••••••"
                       className="input-field" />
              </div>

              <button id="btn-register-submit" type="submit" disabled={loading}
                      className="btn-primary w-full mt-2">
                <span>{loading ? 'Creating account…' : 'Create Account'}</span>
              </button>
            </form>

            <p className="text-center text-slate-400 text-sm mt-6">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold no-underline" style={{ color: '#00FF87' }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Track • Simulate • Improve • Get Selected 🏆
        </p>
      </div>
    </div>
  );
}
