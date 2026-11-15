// Constantes compartidas de configuración de tests y utilidades de formato.

export const TEST_LENGTH = 20;
export const TEST_DURATION_SECONDS = 10 * 60;
// Fecha aproximada del examen OPE Renfe 2026 (actualizar cuando se publique)
export const RENFE_EXAM_DATE = new Date('2026-11-15');

export const formatTime = (totalSeconds) => {
  if (totalSeconds === undefined || isNaN(totalSeconds)) return "00:00";
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};
