import React, { useState } from 'react';
import { History, Cloud, Home as HomeIcon, Clock, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '../utils/testHelpers';
import { formatTime } from '../constants';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';

export default function HistoryView({
  currentView, showSearch, setShowSearch, globalStyles, testHistory, setCurrentView, modal
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const filteredHistory = searchQuery.trim().length > 0
    ? testHistory.filter(t =>
        t.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        formatDate(t.date).toLowerCase().includes(searchQuery.toLowerCase())
      )
    : testHistory;

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.5rem', paddingBottom: '6rem' }}>
        <style>{globalStyles}</style>
        <div style={{ maxWidth: '680px', width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={22} color="#FFB300" /> Historial
              <Cloud size={16} color="#7986CB" style={{ marginLeft: '0.3rem' }} />
            </h2>
            <button onClick={() => setCurrentView('menu')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
              <HomeIcon size={15} /> Volver
            </button>
          </div>

          {testHistory.length > 0 && (() => {
            const h7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date(); d.setDate(d.getDate() - (6 - i));
              const ds = d.toDateString();
              const dt = testHistory.filter(t => new Date(t.date).toDateString() === ds);
              return { day: d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.',''), count: dt.length, avg: dt.length > 0 ? Math.round(dt.reduce((s,t)=>s+t.percentage,0)/dt.length) : 0, isToday: ds === new Date().toDateString() };
            });
            const mx = Math.max(1, ...h7.map(d=>d.count));
            return (
              <div className="opo-card-white" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Actividad — 7 días</span>
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem' }}>{testHistory.length} test{testHistory.length !== 1 ? 's' : ''} en total</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.35rem', height: '60px' }}>
                  {h7.map((d, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                      {d.count > 0 && <span style={{ fontSize: '0.58rem', color: d.isToday ? '#FFB300' : '#7986CB', fontWeight: 700 }}>{d.avg}%</span>}
                      <motion.div
                        style={{ width: '100%', background: d.isToday ? '#FFB300' : d.count > 0 ? '#7986CB' : 'rgba(255,255,255,0.05)', borderRadius: '4px 4px 0 0', minHeight: '4px' }}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(4, (d.count/mx)*44)}px` }}
                        transition={{ duration: 0.5, delay: i * 0.06, ease: 'easeOut' }}
                        title={d.count > 0 ? `${d.count} test${d.count>1?'s':''} · ${d.avg}%` : 'Sin actividad'}
                      />
                      <span style={{ fontSize: '0.6rem', color: d.isToday ? '#FFB300' : 'rgba(255,255,255,0.3)', fontWeight: d.isToday ? 700 : 400, textTransform: 'capitalize' }}>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {filteredHistory.length === 0 ? (
            <div className="opo-card" style={{ padding: '3rem', textAlign: 'center' }}>
              <BarChart3 size={48} color="rgba(121,134,203,0.3)" style={{ marginBottom: '1rem' }} />
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.95rem' }}>{searchQuery.trim().length > 0 ? 'No se encontraron resultados' : 'Aún no hay resultados. ¡Completa tu primer test!'}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {filteredHistory.map((record, idx) => (
                <motion.div
                  key={record.id}
                  className="opo-card-white"
                  style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.28, ease: 'easeOut' }}
                >
                  <div>
                    <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.82rem', marginBottom: '0.4rem', fontFamily: "'Nunito', system-ui" }}>{formatDate(record.date)}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                      <span className={`opo-badge ${(record.type === 'Simulacro' || record.type === 'Simulacro') ? 'opo-badge-gold' : record.type === 'Repaso Falladas' ? 'opo-badge-red' : record.type === 'Test Favoritas' ? 'opo-badge-blue' : record.type === 'Test Psicotécnico' ? '' : 'opo-badge-blue'}`}
                        style={record.type === 'Test Psicotécnico' ? { background: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' } : {}}>
                        {record.type || 'Test Aleatorio'}
                      </span>
                      {record.timeSpent !== undefined && (
                        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={11} /> {formatTime(record.timeSpent)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontFamily: "'Nunito', system-ui" }}>Aciertos</div>
                      <div className="opo-title" style={{ color: '#7986CB', fontWeight: 800, fontSize: '1.1rem' }}>
                        {record.score} <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.8rem', fontWeight: 400 }}>/ {record.total}</span>
                      </div>
                    </div>
                    <div style={{ background: record.percentage >= 50 ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)', border: `1px solid ${record.percentage >= 50 ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}`, borderRadius: '10px', padding: '0.4rem 0.8rem', textAlign: 'center', minWidth: '70px' }}>
                      <span className="opo-title" style={{ color: record.percentage >= 50 ? '#86efac' : '#f87171', fontWeight: 800, fontSize: '1rem' }}>{record.percentage}%</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showSearch && (
          <motion.div
            style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(10,14,30,0.96)', display: 'flex', flexDirection: 'column', padding: '1rem' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar en historial…"
                    className="opo-input"
                    style={{ paddingLeft: '2.5rem', fontSize: '1rem' }}
                  />
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                  style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px', padding: '0.75rem 1rem', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                  Cerrar
                </motion.button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {searchQuery.trim().length === 0 ? (
                  <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                    <p>Busca por tipo de test o fecha</p>
                  </div>
                ) : filteredHistory.length === 0 ? (
                  <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                    No se encontraron resultados para "{searchQuery}"
                  </div>
                ) : (
                  <>
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      {filteredHistory.length} resultado{filteredHistory.length !== 1 ? 's' : ''}
                    </p>
                    {filteredHistory.map((record, i) => (
                      <motion.div
                        key={record.id || i}
                        className="opo-card-white"
                        style={{ padding: '0.9rem 1rem', cursor: 'pointer' }}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: 0, lineHeight: 1.5, fontWeight: 700 }}>{formatDate(record.date)}</div>
                            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', margin: '0.3rem 0 0' }}>{record.type === 'Simulacro' ? 'Simulacro' : record.type}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ color: record.percentage >= 50 ? '#86efac' : '#f87171', fontWeight: 800, fontSize: '0.95rem' }}>{record.percentage}%</div>
                            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>{record.score}/{record.total}</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav
        currentView={currentView}
        showSearch={showSearch}
        onHome={() => setCurrentView('selector')}
        onSearch={() => setShowSearch(true)}
        onStats={() => setCurrentView('history')}
        onProfile={() => setCurrentView('profile')}
      />
      <OpoModal modal={modal} />
    </>
  );
}
