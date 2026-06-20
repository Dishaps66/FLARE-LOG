// The AI core of Flare Log rewritten to use Google Gemini instead of Anthropic.
//
// This module exports two functions:
// 1. parseEntry(rawText)      — convert a free‑text log entry into a structured JSON object.
// 2. summarizePatterns(patterns, userContext) — turn already computed correlation numbers
//    into a friendly plain‑language summary. No AI is used to find the patterns; that
//    computation happens in lib/correlation.js. Gemini’s role here is solely to
//    phrase the numbers in a compassionate way.

import { GoogleGenerativeAI } from '@google/generative-ai';

// Instantiate the SDK with your API key. The key should be provided via
// process.env.GEMINI_API_KEY (see .env.local). Never hard‑code secrets in your
// source code. If the key is missing, the SDK will throw an error when
// generateContent is called.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Choose the model best suited for textual tasks. Both `gemini-pro` and
// `gemini-1.5-flash` work for text generation. `gemini-1.5-flash` offers lower
// latency and cost, while `gemini-pro` may produce slightly higher quality
// responses. Feel free to experiment by changing this constant.
const MODEL_NAME = 'gemini-pro';

/**
 * parseEntry
 *
 * Given a patient’s free‑text log entry, return structured tags describing
 * sleep quality, symptoms, stressors and meal pattern. The prompt tells
 * Gemini exactly what JSON shape to return. Should Gemini respond with
 * malformed JSON, the function falls back to neutral defaults so the app
 * never crashes.
 *
 * @param {string} rawText The free‑text symptom entry typed by the user.
 * @returns {Promise<Object>} Structured data parsed from the entry.
 */
export async function parseEntry(rawText) {
  // Compose a prompt that instructs Gemini to extract structured health data
  // from the raw free‑text entry. The model must respond with valid JSON
  // matching the exact schema. See README for a description of each field.
  const prompt = `You extract structured health‑tracking data from a patient's free‑text daily log.
Respond with ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:

{
  "sleep": "good" | "normal" | "poor",
  "symptoms": [{"name": string, "severity": "low" | "medium" | "high"}],
  "stressors": [string],
  "meals": "normal" | "skipped" | "irregular"
}

If the text doesn't mention a field, use a reasonable neutral default ("normal" for sleep/meals, empty array for symptoms/stressors).
Use short, lowercase, underscore_separated tags for symptom names and stressors (e.g. "joint_pain", "work_deadline") so they can be matched consistently across entries.

Patient log: """${rawText}"""`;

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    // Generate content. maxOutputTokens limits the size of the response. Adjust
    // as needed but keep it small since the expected JSON is tiny.
    const result = await model.generateContent(prompt, { maxOutputTokens: 500 });
    const response = await result.response;
    const text = response.text().trim();
    try {
      return JSON.parse(text);
    } catch (err) {
      console.error('Failed to parse Gemini JSON response:', text);
      // Return neutral defaults if parsing fails
      return { sleep: 'normal', symptoms: [], stressors: [], meals: 'normal' };
    }
  } catch (err) {
    console.error('Gemini API error (parseEntry):', err);
    return { sleep: 'normal', symptoms: [], stressors: [], meals: 'normal' };
  }
}

/**
 * summarizePatterns
 *
 * Turn a list of computed correlation patterns into a plain‑language summary.
 * If no patterns were found, a helpful message encourages the user to keep
 * logging. The prompt emphasises that the numbers are already computed and
 * should never be altered or guessed by the model.
 *
 * @param {Array<Object>} computedPatterns The list of pattern objects returned by detectPatterns().
 * @param {string} userContext Contextual information about the patient (optional).
 * @returns {Promise<string>} A short summary describing the correlations.
 */
export async function summarizePatterns(computedPatterns, userContext) {
  if (!Array.isArray(computedPatterns) || computedPatterns.length === 0) {
    return 'Not enough repeating patterns were found yet. Keep logging daily — patterns usually become visible after 2‑3 weeks of entries.';
  }

  const prompt = `You are writing a short, calm, plain‑language summary for a chronic illness patient about to see their doctor.
You will be given ALREADY‑COMPUTED statistical correlations — real counts, not estimates. Do not invent any numbers not given to you.
Do not add medical advice or diagnoses. Just describe the patterns factually and clearly, in a tone that helps the patient feel heard and informed, not alarmed.
Keep it under 150 words.

Patient context: ${userContext}

Computed correlations (real data, do not alter the numbers):
${JSON.stringify(computedPatterns, null, 2)}

Write the summary.`;

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt, { maxOutputTokens: 600 });
    const response = await result.response;
    return response.text().trim();
  } catch (err) {
    console.error('Gemini API error (summarizePatterns):', err);
    return 'Patterns computed but failed to generate summary.';
  }
}