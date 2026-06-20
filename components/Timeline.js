'use client';

function severityColor(severity) {
  if (severity === 'high') return '#C77B58';
  if (severity === 'medium') return '#D9A26C';
  return '#A8B59E';
}

function normalizeSymptoms(symptoms) {
  if (!symptoms) return [];

  if (Array.isArray(symptoms)) {
    return symptoms
      .filter((s) => s && typeof s === 'object')
      .map((s) => ({
        name:
          typeof s.name === 'string'
            ? s.name
            : typeof s.symptom === 'string'
            ? s.symptom
            : '',
        severity:
          typeof s.severity === 'string'
            ? s.severity
            : 'medium',
      }))
      .filter((s) => s.name);
  }

  if (typeof symptoms === 'string') {
    return [
      {
        name: symptoms,
        severity: 'medium',
      },
    ];
  }

  if (typeof symptoms === 'object') {
    return [
      {
        name:
          typeof symptoms.name === 'string'
            ? symptoms.name
            : typeof symptoms.symptom === 'string'
            ? symptoms.symptom
            : '',
        severity:
          typeof symptoms.severity === 'string'
            ? symptoms.severity
            : 'medium',
      },
    ].filter((s) => s.name);
  }

  return [];
}

function normalizeTags(tags) {
  if (!tags) return [];

  if (Array.isArray(tags)) {
    return tags.filter((tag) => typeof tag === 'string');
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

export default function Timeline({ entries }) {
  if (!entries || entries.length === 0) {
    return (
      <div className="card">
        <p className="text-soft">
          No entries yet. Log your first day above to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 style={{ fontSize: 18, marginBottom: 16 }}>Recent entries</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {entries.map((entry) => {
          const structuredData = entry?.structured_data || {};
          const symptoms = normalizeSymptoms(structuredData.symptoms);
          const tags = normalizeTags(entry?.tags);

          return (
            <div
              key={entry.id}
              style={{
                borderLeft: '3px solid var(--color-border)',
                paddingLeft: 14,
              }}
            >
              <div
                className="text-soft"
                style={{ fontSize: 13, marginBottom: 4 }}
              >
                {entry?.entry_date
                  ? new Date(entry.entry_date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'No date'}
              </div>

              <div style={{ fontSize: 14, marginBottom: 6 }}>
                {entry?.raw_text || 'No entry text'}
              </div>

              <div>
                {symptoms.map((s, i) => (
                  <span
                    key={`symptom-${i}`}
                    className="pattern-pill"
                    style={{
                      background: 'transparent',
                      border: `1px solid ${severityColor(s.severity)}`,
                      color: severityColor(s.severity),
                    }}
                  >
                    {s.name.replace(/_/g, ' ')}
                  </span>
                ))}

                {structuredData.sleep === 'poor' && (
                  <span className="pattern-pill">poor sleep</span>
                )}

                {structuredData.meals === 'skipped' && (
                  <span className="pattern-pill">skipped meal</span>
                )}

                {tags.map((tag, i) => (
                  <span
                    key={`tag-${i}`}
                    className="pattern-pill"
                    style={{
                      backgroundColor: '#e0e7ff',
                      border: '1px solid #c7d2fe',
                      color: '#4f46e5',
                    }}
                  >
                    {tag.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}