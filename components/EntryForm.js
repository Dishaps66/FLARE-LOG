'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function EntryForm({ onEntrySaved }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError('');

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;

    try {
      const res = await fetch('/api/parse-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: text, accessToken }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Something went wrong saving your entry');

      setText('');
      onEntrySaved(result.entry);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <label className="text-soft" htmlFor="entry-text" style={{ display: 'block', marginBottom: 8 }}>
        How are you feeling today?
      </label>
      <textarea
        id="entry-text"
        className="input-field"
        placeholder="e.g. Bad cramping today, didn't sleep well, skipped breakfast, stressed about a deadline"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={loading}
      />
      {error && <p className="error-text">{error}</p>}
      <button
        type="submit"
        className="btn-primary"
        disabled={loading || !text.trim()}
        style={{ marginTop: 14 }}
      >
        {loading ? 'Saving…' : 'Log today\u2019s entry'}
      </button>
    </form>
  );
}
