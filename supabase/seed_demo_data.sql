-- ============================================================
-- DEMO SEED DATA (optional, run AFTER you've created a real account)
-- ============================================================
-- HOW TO USE:
-- 1. Sign up for an account in the running app first (so a real
--    auth.users row exists).
-- 2. In Supabase Dashboard → Authentication → Users, copy your
--    user's UUID.
-- 3. Replace 'PASTE-YOUR-USER-UUID-HERE' below with that UUID.
-- 4. Run this whole script in SQL Editor.
--
-- This creates 28 days of realistic entries where flare-ups
-- reliably follow poor-sleep nights — so the "Find Patterns"
-- button has a real, demoable signal to detect live on stage.
-- ============================================================

do $$
declare
  demo_user_id uuid := 'PASTE-YOUR-USER-UUID-HERE';
  d date;
  i int := 0;
begin
  for d in select generate_series(current_date - interval '27 days', current_date, interval '1 day')::date loop
    i := i + 1;

    -- Every 5th-6th day: poor sleep, then a flare 1-2 days later
    if i % 6 = 0 then
      insert into entries (user_id, raw_text, structured_data, entry_date) values
        (demo_user_id, 'Barely slept last night, maybe 3 hours, mind racing',
         '{"sleep":"poor","symptoms":[],"stressors":["insomnia"],"meals":"normal"}'::jsonb, d);
    elsif i % 6 = 1 then
      insert into entries (user_id, raw_text, structured_data, entry_date) values
        (demo_user_id, 'Bad cramping today, pretty severe, had to leave work early',
         '{"sleep":"normal","symptoms":[{"name":"cramping","severity":"high"}],"stressors":[],"meals":"normal"}'::jsonb, d);
    else
      insert into entries (user_id, raw_text, structured_data, entry_date) values
        (demo_user_id, 'Pretty normal day, mild fatigue but nothing major',
         '{"sleep":"normal","symptoms":[{"name":"fatigue","severity":"low"}],"stressors":[],"meals":"normal"}'::jsonb, d);
    end if;
  end loop;
end $$;
