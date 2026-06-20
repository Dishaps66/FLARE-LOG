'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import EntryForm from '../../components/EntryForm';
import Timeline from '../../components/Timeline';
import PatternsPanel from '../../components/PatternsPanel';

export default function DashboardPage() {
  const [entries, setEntries] = useState([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  const loadEntries = useCallback(async () => {
    const { data, error } = await supabase
      .from('entries')
      .select('*')
      .order('entry_date', { ascending: false })
      .limit(20);

    if (!error) setEntries(data);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data?.session) {
        router.replace('/login');
        return;
      }
      setCheckingAuth(false);
      loadEntries();
    });
  }, [router, loadEntries]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

  function handleEntrySaved(newEntry) {
    setEntries((prev) => [newEntry, ...prev]);
  }

  if (checkingAuth) {
    return <div className="container"><p className="text-soft">Loading…</p></div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <h1 style={{ fontSize: 26 }}>Flare Log</h1>
        <button className="btn-secondary" onClick={handleLogout}>Log out</button>
      </div>
      <p className="text-soft" style={{ marginBottom: 28 }}>
        Track today, find the patterns later.
      </p>

      <EntryForm onEntrySaved={handleEntrySaved} />
      <PatternsPanel />
      <Timeline entries={entries} />

      <div style={{ textAlign: 'center', marginTop: 12 }}>
        <a href="/dashboard/summary" className="text-soft">View appointment summary &rarr;</a>
      </div>
    </div>
  );
}
