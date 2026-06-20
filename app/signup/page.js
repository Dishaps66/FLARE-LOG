'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: signupError } = await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (signupError) {
      setError(signupError.message);
      return;
    }

    // If email confirmation is OFF in Supabase settings (recommended for a hackathon demo),
    // the user gets a session immediately and we can go straight to the dashboard.
    const { data } = await supabase.auth.getSession();
    if (data?.session) {
      router.push('/dashboard');
    } else {
      setSuccess(true);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 420, paddingTop: 80 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Flare Log</h1>
      <p className="text-soft" style={{ marginBottom: 28 }}>
        Create an account to start tracking.
      </p>

      {success ? (
        <div className="card">
          <p>Check your email to confirm your account, then log in.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card">
          <div style={{ marginBottom: 16 }}>
            <label className="text-soft" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              className="input-field"
              style={{ marginTop: 6 }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label className="text-soft" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              className="input-field"
              style={{ marginTop: 6 }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      )}

      <p className="text-soft">
        Already have an account? <a href="/login">Log in</a>
      </p>
    </div>
  );
}
