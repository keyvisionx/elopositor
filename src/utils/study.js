// Utilidades de estudio: repaso espaciado, liga semanal, plan diario y notas de corte.

export const DAY_MS = 24 * 60 * 60 * 1000;

// Días hasta el siguiente repaso según el nivel de la pregunta fallada (0 = recién fallada).
// Tras acertar en repaso se sube de nivel; al superar el último, la pregunta sale de "Falladas".
export const REVIEW_DAYS = [1, 3, 7];
export const REVIEW_GRADUATE_STEP = 3;

// Tests diarios recomendados según las horas de estudio del registro.
export const TESTS_PER_DAY = {
  'Menos de 1h': 1,
  '1–2 horas': 2,
  '2–4 horas': 3,
  'Más de 4h': 4,
};

// Notas de corte de referencia (en %) por convocatoria. Rellenar con datos oficiales cuando se tengan.
// Ejemplo: { renfe: { year: 2025, percentage: 60 } }
export const NOTAS_CORTE = {};

// Semana ISO del calendario, por ejemplo "2026-W47". Identifica la liga semanal.
export function weekKey(date = new Date()) {
  const t = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / DAY_MS + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

// Preguntas falladas que toca repasar hoy.
export function dueFailedIds(failedIds, review, now = Date.now()) {
  return failedIds.filter(id => !review?.[id] || (review[id].next || 0) <= now);
}

// Porcentaje de acierto por bloque, usando el historial (mínimo de preguntas para contar).
export function blockAccuracy(testHistory, minTotal = 5) {
  const acc = {};
  testHistory.forEach(r => {
    Object.entries(r.blockStats || {}).forEach(([bloque, s]) => {
      if (!acc[bloque]) acc[bloque] = { total: 0, correct: 0 };
      acc[bloque].total += s.total || 0;
      acc[bloque].correct += s.correct || 0;
    });
  });
  return Object.entries(acc)
    .filter(([, s]) => s.total >= minTotal)
    .map(([bloque, s]) => ({ bloque, percentage: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.percentage - b.percentage);
}
