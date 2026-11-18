import React from 'react';
import { Target, RefreshCw, TrendingUp, Award } from 'lucide-react';
import { TESTS_PER_DAY, NOTAS_CORTE, blockAccuracy } from '../utils/study';

// Plan diario automático: objetivo de tests según las horas de estudio, repasos pendientes,
// bloque más débil y comparación con la nota de corte (cuando haya datos).
export default function StudyPlanCard({ testHistory, failedCount, dueCount, userProfileData, convocatoria, onStartFailed, onStartRandom }) {
  const target = TESTS_PER_DAY[userProfileData?.horasEstudio] || 1;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const doneToday = testHistory.filter(r => new Date(r.date) >= startOfToday).length;
  const remaining = Math.max(0, target - doneToday);

  const weakest = blockAccuracy(testHistory)[0];
  const lastSim = testHistory.find(r => r.type === 'Simulacro' || r.type === 'Simulacro Oficial');
  const corte = convocatoria ? NOTAS_CORTE[convocatoria] : null;

  const pct = Math.min(100, Math.round((doneToday / target) * 100));
  const item = (icon, text, action) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0', borderTop: '1px solid rgba(121,134,203,0.12)' }}>
      <div style={{ flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, color: 'rgba(255,255,255,0.75)', fontSize: '0.88rem', lineHeight: 1.45 }}>{text}</div>
      {action}
    </div>
  );
  const btn = (label, onClick) => (
    <button onClick={onClick} style={{ padding: '0.5rem 0.9rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #FFB300, #FFC933)', color: '#0f1429', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>{label}</button>
  );

  return (
    <div style={{ maxWidth: '1000px', margin: '1rem auto 0', padding: '0 1rem' }}>
      <div style={{ background: 'rgba(40,53,147,0.25)', border: '1px solid rgba(121,134,203,0.25)', borderRadius: '16px', padding: '1.1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ color: 'white', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem' }}>Tu plan de hoy</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700 }}>{doneToday} de {target} tests</div>
        </div>
        <div className="opo-progress-bar" style={{ marginTop: '0.6rem' }}>
          <div className="opo-progress-fill" style={{ width: `${pct}%`, background: '#4ade80' }} />
        </div>

        {remaining > 0
          ? item(<Target size={18} color="#FFB300" />, `Haz ${remaining} test${remaining !== 1 ? 's' : ''} más para cumplir tu objetivo de hoy.`, btn('Empezar', onStartRandom))
          : item(<Award size={18} color="#4ade80" />, '¡Objetivo de hoy cumplido! Cualquier test extra suma.', btn('Seguir', onStartRandom))}

        {dueCount > 0 && item(<RefreshCw size={18} color="#7986CB" />, `Tienes ${dueCount} fallada${dueCount !== 1 ? 's' : ''} para repasar hoy.`, btn('Repasar', onStartFailed))}
        {failedCount > 0 && dueCount === 0 && item(<RefreshCw size={18} color="rgba(255,255,255,0.35)" />, `${failedCount} fallada${failedCount !== 1 ? 's' : ''} programadas para más adelante.`, null)}

        {weakest && weakest.percentage < 60 && item(<TrendingUp size={18} color="#f87171" />, `Refuerza ${weakest.bloque}: llevas un ${weakest.percentage}% de aciertos.`, null)}

        {corte && lastSim && item(<Award size={18} color="#FFB300" />, `Último simulacro: ${lastSim.percentage}%. Nota de corte de referencia: ${corte.percentage}% (${corte.year}).`, null)}
      </div>
    </div>
  );
}
