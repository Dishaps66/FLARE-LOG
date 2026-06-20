import { NextResponse } from 'next/server';
import { getSupabaseForRequest } from '../../../lib/supabaseServer';
// Import Gemini-based parsing function instead of Claude.
import { parseEntry } from '../../../lib/gemini';

export async function POST(request) {
  try {
    const { rawText, accessToken } = await request.json();

    if (!rawText || !accessToken) {
      return NextResponse.json({ error: 'Missing rawText or accessToken' }, { status: 400 });
    }

    const supabase = getSupabaseForRequest(accessToken);

    // Confirm who the token belongs to — never trust a client-sent user_id
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const structuredData = await parseEntry(rawText);

    const { data, error } = await supabase
      .from('entries')
      .insert({
        user_id: userData.user.id,
        raw_text: rawText,
        structured_data: structuredData,
        entry_date: new Date().toISOString().slice(0, 10),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ entry: data });
  } catch (err) {
    console.error('parse-entry error:', err);
    return NextResponse.json({ error: 'Failed to save entry' }, { status: 500 });
  }
}
