const DEFAULT_WINDOW_DAYS = 2;
const DEFAULT_MIN_OCCURRENCES = 2;

function daysBetween(dateA, dateB) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((new Date(dateB) - new Date(dateA)) / msPerDay);
}

function normalizeSymptoms(symptoms) {
  if (!symptoms) return [];

  if (Array.isArray(symptoms)) {
    return symptoms
      .map((s) => {
        if (typeof s === 'string') return s;
        if (s && typeof s.name === 'string') return s.name;
        if (s && typeof s.symptom === 'string') return s.symptom;
        return null;
      })
      .filter(Boolean);
  }

  if (typeof symptoms === 'string') return [symptoms];

  if (typeof symptoms === 'object') {
    if (typeof symptoms.name === 'string') return [symptoms.name];
    if (typeof symptoms.symptom === 'string') return [symptoms.symptom];
  }

  return [];
}

function normalizeStressors(stressors) {
  if (!stressors) return [];

  if (Array.isArray(stressors)) {
    return stressors
      .map((s) => {
        if (typeof s === 'string') return s;
        if (s && typeof s.name === 'string') return s.name;
        return null;
      })
      .filter(Boolean);
  }

  if (typeof stressors === 'string') return [stressors];

  return [];
}

function extractTriggers(entry) {
  const data = entry?.structured_data || {};
  const triggers = [];

  if (data.sleep === 'poor') triggers.push('poor_sleep');
  if (data.meals === 'skipped') triggers.push('skipped_meal');
  if (data.meals === 'irregular') triggers.push('irregular_meal');

  normalizeStressors(data.stressors).forEach((stressor) => {
    triggers.push(`stress_${stressor.toLowerCase().replace(/\s+/g, '_')}`);
  });

  return triggers;
}

function extractSymptoms(entry) {
  const data = entry?.structured_data || {};
  return normalizeSymptoms(data.symptoms).map((s) =>
    s.toLowerCase().replace(/\s+/g, '_')
  );
}

export function detectPatterns(entries, options = {}) {
  if (!Array.isArray(entries)) return [];

  const windowDays = options.windowDays ?? DEFAULT_WINDOW_DAYS;
  const minOccurrences = options.minOccurrences ?? DEFAULT_MIN_OCCURRENCES;

  const sorted = [...entries]
    .filter((e) => e?.entry_date && e?.structured_data)
    .sort((a, b) => new Date(a.entry_date) - new Date(b.entry_date));

  const triggerDates = {};
  const coOccurrence = {};

  for (const entry of sorted) {
    for (const trigger of extractTriggers(entry)) {
      if (!triggerDates[trigger]) triggerDates[trigger] = [];
      triggerDates[trigger].push(entry.entry_date);
    }
  }

  for (const entry of sorted) {
    const symptoms = extractSymptoms(entry);
    if (symptoms.length === 0) continue;

    for (const [trigger, dates] of Object.entries(triggerDates)) {
      for (const triggerDate of dates) {
        const diff = daysBetween(triggerDate, entry.entry_date);

        if (diff >= 0 && diff <= windowDays) {
          for (const symptom of symptoms) {
            const key = `${trigger}||${symptom}`;
            coOccurrence[key] = (coOccurrence[key] || 0) + 1;
          }
        }
      }
    }
  }

  const results = [];

  for (const [key, occurrences] of Object.entries(coOccurrence)) {
    const [trigger, symptom] = key.split('||');
    const totalOpportunities = triggerDates[trigger]?.length || 0;

    if (occurrences >= minOccurrences && totalOpportunities > 0) {
      results.push({
        trigger_factor: trigger,
        symptom,
        occurrences,
        total_opportunities: totalOpportunities,
        confidence:
          Math.round((occurrences / totalOpportunities) * 100) / 100,
      });
    }
  }

  return results.sort(
    (a, b) => b.confidence - a.confidence || b.occurrences - a.occurrences
  );
}