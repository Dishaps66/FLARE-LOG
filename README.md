# Flare Log

A symptom-pattern tracker for chronic illnesses that mainstream health apps ignore — PCOS, endometriosis, fibromyalgia, long COVID, and similar conditions.

Log how you're feeling in plain language. The app extracts structured data with **Google Gemini**, looks for real statistical correlations between triggers (poor sleep, stress, skipped meals) and symptoms across your history, and turns those into a doctor‑ready summary before your next appointment.

## How it works

1. **You log an entry** in free text ("bad cramping today, didn't sleep well, stressed about work").
2. **Gemini parses it** into structured tags (symptom, severity, sleep quality, stressors) — `lib/gemini.js → parseEntry()`.
3. **Plain code counts real correlations** across your stored entries — `lib/correlation.js`. This is deliberately NOT an LLM guess; it's actual co-occurrence counting, so the patterns shown are trustworthy, not hallucinated.
4. **Gemini phrases the computed numbers** in calm, plain language — `lib/gemini.js → summarizePatterns()`. Gemini is never asked to invent a correlation, only to describe one that was already calculated.
5. **You generate an appointment summary** — symptom frequency, severity breakdown, and detected patterns, ready to print or screen-share with a doctor.

## Tech stack

- **Frontend:** Next.js 14 (App Router), plain CSS (no framework — see `app/globals.css` for the design system)
- **Auth + Database:** Supabase (Postgres + built-in Auth + Row Level Security)
 - **AI:** Google Gemini (via `@google/generative-ai`) for parsing and summarization
- **Hosting:** Vercel (frontend + API routes together, since Next.js API routes deploy as serverless functions)

## Project structure

```
flare-log/
├── app/
│   ├── page.js                  # redirects to /login or /dashboard
│   ├── layout.js                # root layout, loads fonts
│   ├── globals.css               # design tokens + shared styles
│   ├── login/page.js
│   ├── signup/page.js
│   ├── dashboard/
│   │   ├── page.js               # main app screen
│   │   └── summary/page.js       # doctor-ready summary
│   └── api/
│       ├── parse-entry/route.js      # Gemini parses a new entry
│       ├── generate-patterns/route.js # correlation engine + Gemini summary
│       └── summary/route.js          # builds the appointment summary
├── components/
│   ├── EntryForm.js
│   ├── Timeline.js
│   └── PatternsPanel.js
├── lib/
│   ├── supabaseClient.js        # browser-side Supabase client
│   ├── supabaseServer.js        # server-side Supabase client (per-request auth)
│   ├── gemini.js                 # the two Gemini prompts
│   └── correlation.js            # pure-code pattern detection
└── supabase/
    ├── schema.sql                 # run this first, in Supabase SQL Editor
    └── seed_demo_data.sql         # optional — realistic demo data for live demos
```

See the setup walkthrough provided alongside this project for exact step-by-step commands to run locally, push to GitHub, and deploy.
