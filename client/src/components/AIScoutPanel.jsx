import React, { useState, useRef } from 'react';

export default function AIScoutPanel() {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const generateReport = async () => {
    setLoading(true);
    setStarted(true);
    setReport('');
    setError('');

    const token = localStorage.getItem('cricpath_token');

    try {
      const response = await fetch('/api/ai-scout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Failed to connect to AI Scout');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      abortRef.current = reader;

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep incomplete line

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.text) {
                setReport((prev) => prev + parsed.text);
              }
              if (parsed.done) {
                setLoading(false);
              }
              if (parsed.error) {
                setError(parsed.error);
                setLoading(false);
              }
            } catch (_) {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatReport = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#00FF87">$1</strong>')
      .replace(/^## (.*)/gm, '<h3 style="color:#9F67FF;font-size:1rem;margin:16px 0 8px;font-weight:700">$1</h3>')
      .replace(/^# (.*)/gm, '<h2 style="color:#00FF87;font-size:1.1rem;margin:20px 0 10px;font-weight:800">$1</h2>')
      .replace(/^\d+\. /gm, '<br/>• ')
      .replace(/^- /gm, '<br/>• ');
  };

  return (
    <div className="glass-card p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            🤖 <span className="gradient-text">AI Scout Report</span>
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Powered by Claude AI – personalized coaching & selection advice
          </p>
        </div>
        <button
          id="btn-generate-scout"
          onClick={generateReport}
          disabled={loading}
          className="btn-primary text-sm"
        >
          <span>{loading ? '⚡ Analysing…' : started ? '🔄 Regenerate' : '⚡ Generate Report'}</span>
        </button>
      </div>

      {/* Loading state */}
      {loading && !report && (
        <div className="flex items-center gap-3 py-4">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div key={i}
                   className="w-2 h-2 rounded-full animate-bounce"
                   style={{ background: '#00FF87', animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <span className="text-slate-400 text-sm">Claude is analysing your career data…</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
          ⚠️ {error}. Make sure your CLAUDE_API_KEY is set in .env.
        </div>
      )}

      {/* Streaming report */}
      {report && (
        <div
          className="p-4 rounded-xl text-sm leading-relaxed ai-text-stream animate-fade-in"
          style={{
            background: 'rgba(0,0,0,0.3)',
            border: '1px solid rgba(0,255,135,0.1)',
            maxHeight: '400px',
            overflowY: 'auto',
          }}
          dangerouslySetInnerHTML={{ __html: formatReport(report) }}
        />
      )}

      {/* Empty state */}
      {!started && (
        <div className="py-8 text-center text-slate-500">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-sm">Click "Generate Report" to get your AI-powered</p>
          <p className="text-sm">coaching analysis and selection roadmap</p>
        </div>
      )}

      {/* Cursor blink while streaming */}
      {loading && report && (
        <span
          className="inline-block w-0.5 h-4 ml-0.5"
          style={{ background: '#00FF87', animation: 'pulse 0.8s infinite' }}
        />
      )}
    </div>
  );
}
