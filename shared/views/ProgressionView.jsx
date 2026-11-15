import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { BADGES, BADGE_RARITIES, getXpProgressToNextLevel } from '../constants-gamification';

export const ProgressionView = ({
  globalStyles,
  userProgressData,
  testHistory,
  currentView,
  showSearch,
  setShowSearch,
  setCurrentView,
  streak,
}) => {
  const [selectedBadge, setSelectedBadge] = useState(null);

  const totalXp = userProgressData?.totalXp || 0;
  const unlockedBadges = userProgressData?.unlockedBadges || [];
  const progress = getXpProgressToNextLevel(totalXp);

  // Calcular estadísticas
  const totalTests = testHistory.length;
  const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((acc, curr) => acc + curr.percentage, 0) / totalTests) : 0;
  const perfectScores = testHistory.filter(t => t.percentage === 100).length;

  // Agrupar badges por rarity
  const badgesByRarity = {
    common: BADGES.filter(b => b.rarity === 'common'),
    uncommon: BADGES.filter(b => b.rarity === 'uncommon'),
    rare: BADGES.filter(b => b.rarity === 'rare'),
    epic: BADGES.filter(b => b.rarity === 'epic'),
  };

  const isBadgeUnlocked = (badgeId) => unlockedBadges.includes(badgeId);

  return (
    <>
      <motion.div
        className="opo-screen"
        style={{ display: 'flex', justifyContent: 'center', paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingBottom: '5.5rem' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <style>{globalStyles}</style>
        <div style={{ maxWidth: '720px', width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingTop: '1rem' }}>

          {/* HEADER */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid rgba(121,134,203,0.08)' }}>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => setCurrentView('menu')}
              title="Volver"
              style={{ background: 'rgba(121,134,203,0.08)', border: 'none', color: '#7986CB', cursor: 'pointer', padding: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', transition: 'all 0.2s' }}
            >
              <ArrowLeft size={22} />
            </motion.button>
            <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.15rem', color: 'white', textAlign: 'center', flex: 1, letterSpacing: '-0.01em' }}>
              🎮 Tu Progresión
            </span>
            <div style={{ width: '48px' }} />
          </div>

          {/* NIVEL PRINCIPAL - GRANDE Y DESTACADO */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            style={{
              background: `linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(93,173,226,0.15) 100%)`,
              border: '2px solid rgba(124,58,237,0.4)',
              borderRadius: '32px',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.5rem',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: -60, right: -60, width: 250, height: 250, background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                fontSize: '4.5rem',
                zIndex: 1,
                textShadow: '0 0 30px rgba(124,58,237,0.5)',
              }}
            >
              ⭐
            </motion.div>

            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div style={{ fontFamily: "'Sora', system-ui", fontSize: '0.85rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                NIVEL ACTUAL
              </div>
              <div style={{ fontFamily: "'Sora', system-ui", fontSize: '3.5rem', fontWeight: 900, color: '#FFB300', lineHeight: 1 }}>
                {progress.currentLevel}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {unlockedBadges.length} / {BADGES.length} Logros
              </div>
            </div>

            {/* BARRA DE PROGRESO */}
            <div style={{ width: '100%', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Progreso al siguiente nivel</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#FFB300' }}>{progress.percentage}%</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: 'linear-gradient(90deg, #FFB300 0%, #c084fc 100%)', borderRadius: '99px' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percentage}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.6rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                <span>{progress.currentXp} XP</span>
                <span>{progress.xpNeeded} XP para nivel {progress.currentLevel + 1}</span>
              </div>
            </div>
          </motion.div>

          {/* ESTADÍSTICAS RÁPIDAS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem' }}>
            {[
              { icon: '📝', label: 'Tests', value: totalTests },
              { icon: '⭐', label: 'Promedio', value: `${avgScore}%` },
              { icon: '🔥', label: 'Racha', value: `${streak}d` },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.1 }}
                style={{
                  background: 'rgba(121,134,203,0.08)',
                  borderRadius: '16px',
                  padding: '1rem',
                  textAlign: 'center',
                  border: '1px solid rgba(121,134,203,0.15)',
                }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>{stat.icon}</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.3rem', fontWeight: 800, color: '#FFB300', marginBottom: '0.3rem' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* LOGROS POR RARITY */}
          {['epic', 'rare', 'uncommon', 'common'].map((rarity) => (
            badgesByRarity[rarity].length > 0 && (
              <motion.div
                key={rarity}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: BADGE_RARITIES[rarity].color,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginBottom: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  <div style={{ width: '3px', height: '12px', background: BADGE_RARITIES[rarity].color, borderRadius: '2px' }} />
                  {rarity === 'epic' ? '✨ Épicos' : rarity === 'rare' ? '🏆 Raros' : rarity === 'uncommon' ? '💎 Poco Comunes' : '⭐ Comunes'}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.7rem', marginBottom: '1.5rem' }}>
                  {badgesByRarity[rarity].map((badge) => {
                    const isUnlocked = isBadgeUnlocked(badge.id);
                    return (
                      <motion.div
                        key={badge.id}
                        whileHover={isUnlocked ? { scale: 1.05 } : {}}
                        whileTap={isUnlocked ? { scale: 0.95 } : {}}
                        onClick={() => isUnlocked && setSelectedBadge(badge)}
                        style={{
                          background: BADGE_RARITIES[rarity].bg,
                          border: `1.5px solid ${BADGE_RARITIES[rarity].border}`,
                          borderRadius: '16px',
                          padding: '1rem 0.75rem',
                          textAlign: 'center',
                          cursor: isUnlocked ? 'pointer' : 'default',
                          opacity: isUnlocked ? 1 : 0.3,
                          filter: isUnlocked ? 'none' : 'grayscale(100%)',
                          transition: 'all 0.2s',
                          position: 'relative',
                        }}
                      >
                        {!isUnlocked && (
                          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Lock size={20} color="rgba(255,255,255,0.3)" />
                          </div>
                        )}
                        <div style={{ fontSize: '2rem', marginBottom: '0.3rem', opacity: isUnlocked ? 1 : 0.4 }}>{badge.icon}</div>
                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: isUnlocked ? 'white' : 'rgba(255,255,255,0.5)', lineHeight: 1.2 }}>
                          {badge.name}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )
          ))}

          {/* MODAL DE BADGE SELECCIONADO */}
          <AnimatePresence>
            {selectedBadge && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedBadge(null)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(5,8,20,0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1000,
                  padding: '1.25rem',
                  backdropFilter: 'blur(6px)',
                }}
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    background: 'linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(93,173,226,0.15) 100%)',
                    border: `2px solid ${BADGE_RARITIES[selectedBadge.rarity].border}`,
                    borderRadius: '24px',
                    padding: '2rem',
                    maxWidth: '320px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{selectedBadge.icon}</div>
                  <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.3rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem' }}>
                    {selectedBadge.name}
                  </div>
                  <div style={{ color: BADGE_RARITIES[selectedBadge.rarity].color, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '1rem' }}>
                    {selectedBadge.rarity}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    {selectedBadge.description}
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedBadge(null)}
                    style={{
                      background: '#FFB300',
                      color: '#1a1200',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '0.8rem 1.5rem',
                      fontFamily: "'Sora', system-ui",
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                    }}
                  >
                    Cerrar
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <BottomNav
        currentView={currentView}
        showSearch={showSearch}
        onHome={() => setCurrentView('selector')}
        onSearch={() => setShowSearch(true)}
        onStats={() => setCurrentView('progression')}
        onProfile={() => setCurrentView('profile')}
      />
    </>
  );
};
