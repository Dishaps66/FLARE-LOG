'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleEmailLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push('/dashboard');
  }

  async function handleGoogleLogin() {
    setError('');

    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/dashboard`
        : 'https://flare-log.vercel.app/dashboard';

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
      },
    });

    if (error) {
      setError(error.message);
    }
  }

  return (
    <div className="container">
      <h1>Welcome back</h1>
      <p className="text-soft">Login to continue tracking your health patterns.</p>

      <div className="card">
        <form onSubmit={handleEmailLogin}>
          <label>Email</label>
          <input
            className="input-field"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            className="input-field"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <button
          className="btn-secondary"
          style={{ marginTop: 12, width: '100%' }}
          onClick={handleGoogleLogin}
        >
          Continue with Google
        </button>

        <p className="text-soft" style={{ marginTop: 16 }}>
          New user? <Link href="/signup">Create account</Link>
        </p>
      </div>
    </div>
  );
}