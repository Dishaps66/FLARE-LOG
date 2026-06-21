'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/dashboard`
        : 'https://flare-log.vercel.app/dashboard';

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage('Account created. Please check your email to confirm login.');
  }

  async function handleGoogleSignup() {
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
      <h1>Create account</h1>
      <p className="text-soft">Start tracking symptoms and discovering patterns.</p>

      <div className="card">
        <form onSubmit={handleSignup}>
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
          {message && <p className="text-soft">{message}</p>}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <button
          className="btn-secondary"
          style={{ marginTop: 12, width: '100%' }}
          onClick={handleGoogleSignup}
        >
          Continue with Google
        </button>

        <p className="text-soft" style={{ marginTop: 16 }}>
          Already have an account? <Link href="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}