'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';

export default function SummaryPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) {
        router.replace('/login');
        return;
      }

      try {
        const res = await fetch('/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessToken: sessionData.session.access_token,
          }),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Failed to load summary');
        setSummary(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: 24 }}>Appointment summary</h1>
        <a href="/dashboard" className="text-soft">
          &larr; Back
        </a>
      </div>

      {loading && <p className="text-soft">Loading…</p>}
      {error && <p className="error-text">{error}</p>}

      {summary && (
        <>
          <div className="card">
            <p className="text-soft" style={{ marginBottom: 4 }}>
              Tracking period
            </p>
            <p style={{ fontSize: 15 }}>
              {summary.dateRange.from} &mdash; {summary.dateRange.to} (
              {summary.totalEntries} entries logged)
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>
              Symptom frequency
            </h3>
            {Object.keys(summary.symptomCounts).length === 0 ? (
              <p className="text-soft">No symptoms logged yet.</p>
            ) : (
              Object.entries(summary.symptomCounts).map(
                ([name, counts]) => (
                  <div key={name} style={{ marginBottom: 10 }}>
                    <strong style={{ fontSize: 14 }}>
                      {name.replace(/_/g, ' ')}
                    </strong>
                    <span className="text-soft">
                      {' '}
                      &mdash; logged {counts.count} times
                    </span>
                    <div
                      className="text-soft"
                      style={{ fontSize: 13 }}
                    >
                      high: {counts.high || 0} &nbsp;·&nbsp; medium:{' '}
                      {counts.medium || 0} &nbsp;·&nbsp; low:{' '}
                      {counts.low || 0}
                    </div>
                  </div>
                )
              )
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>
              Detected patterns
            </h3>
            {summary.patterns.length === 0 ? (
              <p className="text-soft">
                No repeating patterns detected yet.
              </p>
            ) : (
              summary.patterns.map((p, i) => (
                <p
                  key={i}
                  style={{ fontSize: 14, marginBottom: 6 }}
                >
                  <strong>
                    {p.trigger_factor.replace(/_/g, ' ')}
                  </strong>{' '}
                  preceded{' '}
                  <strong>{p.symptom.replace(/_/g, ' ')}</strong> in{' '}
                  {p.occurrences} of {p.total_opportunities}{' '}
                  instances (
                  {Math.round(p.confidence * 100)}% of the time).
                </p>
              ))
            )}
          </div>

          {/* Print button: wrap window.print() in setTimeout to ensure compatibility */}
          <button
            className="btn-secondary"
            onClick={() => {
              if (
                typeof window !== 'undefined' &&
                typeof window.print === 'function'
              ) {
                setTimeout(() => {
                  try {
                    window.print();
                  } catch (err) {
                    console.error(
                      'Failed to trigger print:',
                      err
                    );
                  }
                }, 0);
              }
            }}
          >
            Print / save as PDF
          </button>
        </>
      )}
    </div>
  );
}