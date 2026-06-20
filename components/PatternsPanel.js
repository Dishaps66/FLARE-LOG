'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function PatternsPanel() {
  const [patterns, setPatterns] = useState(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function findPatterns() {
    setLoading(true);
    setError('');

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;

    try {
      const res = await fetch('/api/generate-patterns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to find patterns');

      setPatterns(result.patterns);
      setSummary(result.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h3 style={{ fontSize: 18 }}>Patterns</h3>
        <button className="btn-secondary" onClick={findPatterns} disabled={loading}>
          {loading ? 'Looking…' : 'Find patterns'}
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {summary && (
        <p style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 14 }}>{summary}</p>
      )}

      {patterns && patterns.length > 0 && (
        <div>
          {patterns.map((p, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <span className="pattern-pill">
                {p.trigger_factor.replace(/_/g, ' ')} → {p.symptom.replace(/_/g, ' ')}
              </span>
              <span className="text-soft">
                {p.occurrences} of {p.total_opportunities} times ({Math.round(p.confidence * 100)}%)
              </span>
            </div>
          ))}
        </div>
      )}

      {!summary && !loading && (
        <p className="text-soft">Click "Find patterns" once you've logged a few days of entries.</p>
      )}
    </div>
  );
}
