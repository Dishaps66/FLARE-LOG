'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (loginError) {
      setError(loginError.message);
      return;
    }

    router.push('/dashboard');
  }

  async function handleGoogleSignIn() {
    setError('');

    const { error: googleError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (googleError) {
      setError(googleError.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 420, paddingTop: 80 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Flare Log</h1>

      <p className="text-soft" style={{ marginBottom: 28 }}>
        Welcome back.
      </p>

      <form onSubmit={handleSubmit} className="card">
        <div style={{ marginBottom: 16 }}>
          <label className="text-soft" htmlFor="email">
            Email
          </label>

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
          <label className="text-soft" htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            required
            className="input-field"
            style={{ marginTop: 6 }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={handleGoogleSignIn}
          style={{ width: '100%', marginTop: 12 }}
        >
          Continue with Google
        </button>
      </form>

      <p className="text-soft">
        Don't have an account? <a href="/signup">Sign up</a>
      </p>
    </div>
  );
}