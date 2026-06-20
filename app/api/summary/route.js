import { NextResponse } from 'next/server';
import { getSupabaseForRequest } from '../../../lib/supabaseServer';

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

    const { data: entries } = await supabase
      .from('entries')
      .select('entry_date, structured_data')
      .eq('user_id', userData.user.id)
      .order('entry_date', { ascending: true });

    const { data: patterns } = await supabase
      .from('patterns')
      .select('*')
      .eq('user_id', userData.user.id)
      .order('detected_at', { ascending: false })
      .limit(10);

    // Tally symptom frequency/severity directly from stored data — no AI needed,
    // this is just arithmetic over real rows, which is exactly what a doctor wants to trust.
    const symptomCounts = {};
    for (const entry of entries || []) {
      for (const symptom of entry.structured_data.symptoms || []) {
        if (!symptomCounts[symptom.name]) {
          symptomCounts[symptom.name] = { count: 0, high: 0, medium: 0, low: 0 };
        }
        symptomCounts[symptom.name].count += 1;
        symptomCounts[symptom.name][symptom.severity] = (symptomCounts[symptom.name][symptom.severity] || 0) + 1;
      }
    }

    return NextResponse.json({
      dateRange: {
        from: entries?.[0]?.entry_date || null,
        to: entries?.[entries.length - 1]?.entry_date || null,
      },
      totalEntries: entries?.length || 0,
      symptomCounts,
      patterns: patterns || [],
    });
  } catch (err) {
    console.error('summary error:', err);
    return NextResponse.json({ error: 'Failed to build summary' }, { status: 500 });
  }
}
