import { NextResponse } from 'next/server';
import { getSupabaseForRequest } from '../../../lib/supabaseServer';
import { detectPatterns } from '../../../lib/correlation';
// Import Gemini-based summarization instead of Claude.
import { summarizePatterns } from '../../../lib/gemini';

export async function POST(request) {
  try {
    const { accessToken } = await request.json();
    if (!accessToken) {
      return NextResponse.json({ error: 'Missing accessToken' }, { status: 400 });
    }

    const supabase = getSupabaseForRequest(accessToken);

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Pull this user's entries (RLS guarantees this can never leak another user's rows)
    const { data: entries, error: entriesError } = await supabase
      .from('entries')
      .select('entry_date, structured_data')
      .eq('user_id', userData.user.id)
      .order('entry_date', { ascending: true });

    if (entriesError) throw entriesError;

    if (!entries || entries.length < 5) {
      return NextResponse.json({
        patterns: [],
        summary: `Log at least 5 days of entries before checking for patterns. You currently have ${entries?.length || 0}.`,
      });
    }

    // Step 1: real statistical correlation, computed in plain code (lib/correlation.js)
    const computedPatterns = detectPatterns(entries);

    // Step 2: Claude phrases the ALREADY-COMPUTED numbers in plain language — it never invents the correlation itself
    const summary = await summarizePatterns(computedPatterns, 'Chronic illness symptom tracking patient');

    // Persist the detected patterns so the dashboard can show history without recomputing
    if (computedPatterns.length > 0) {
      const rows = computedPatterns.map((p) => ({
        user_id: userData.user.id,
        trigger_factor: p.trigger_factor,
        symptom: p.symptom,
        occurrences: p.occurrences,
        total_opportunities: p.total_opportunities,
        confidence: p.confidence,
        summary,
      }));
      await supabase.from('patterns').insert(rows);
    }

    return NextResponse.json({ patterns: computedPatterns, summary });
  } catch (err) {
    console.error('generate-patterns error:', err);
    return NextResponse.json({ error: 'Failed to generate patterns' }, { status: 500 });
  }
}
