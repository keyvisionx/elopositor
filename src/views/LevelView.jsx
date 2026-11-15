import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Lock } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';

export const LevelView = ({
  globalStyles,
  convocatoria,
  currentLevel,
  totalLevels,
  completedLevels,
  userLevel,
  testHistory,
  setCurrentView,
  startLevel,
  onGoBack,
}) => {
  if (!currentLevel || totalLevels === 0) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontSize: '2rem' }}>⚙️</div>
        <p>Cargando niveles...</p>
        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>currentLevel: {currentLevel ? 'OK' : 'null'}, totalLevels: {totalLevels}</p>
      </div>
    );
  }

  const levelEmoji = currentLevel.id % 10 === 0 ? '🏆' : currentLevel.id % 5 === 0 ? '⭐' : '🎮';
  const isLocked = currentLevel.id > userLevel;
  const levelAttempts = testHistory.filter(t => t.type && t.type.includes(`Nivel ${currentLevel.id}`)).length;
  const bestScore = levelAttempts > 0 ? Math.max(...testHistory.filter(t => t.type && t.type.includes(`Nivel ${currentLevel.id}`)).map(t => t.percentage)) : null;

  const progressPercentage = Math.round((completedLevels / totalLevels) * 100);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <>
      <motion.div
        className="opo-screen"
        style={{ display: 'flex', justifyContent: 'center', paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingBottom: '5.5rem' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <style>{globalStyles}</style>
        <div style={{ maxWidth: '600px', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem', paddingTop: '1.5rem' }}>

          {/* HEADER */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={onGoBack}
              style={{
                background: 'rgba(121,134,203,0.08)',
                border: 'none',
                color: '#7986CB',
                cursor: 'pointer',
                padding: '0.65rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '10px',
                transition: 'all 0.2s'
              }}
            >
              <ArrowLeft size={22} />
            </motion.button>
            <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.95rem', color: 'white' }}>
              {convocatoria === 'logirail' ? '🚃 LogiRAIL' : convocatoria === 'adif' ? '🚉 ADIF' : '🚂 Renfe'}
            </span>
            <div style={{ width: '48px' }} />
          </div>

          {/* BOTÓN DE JUGAR - ARRIBA */}
          <motion.button
            variants={itemVariants}
            whileTap={{ scale: isLocked ? 1 : 0.95 }}
            whileHover={!isLocked ? { scale: 1.05 } : {}}
            onClick={!isLocked ? startLevel : undefined}
            disabled={isLocked}
            style={{
              width: '100%',
              padding: '1.2rem',
              background: isLocked
                ? 'rgba(121,134,203,0.08)'
                : 'linear-gradient(135deg, #FFB300 0%, #FFD700 100%)',
              border: isLocked ? '1.5px solid rgba(121,134,203,0.2)' : 'none',
              borderRadius: '24px',
              fontSize: '1.2rem',
              fontWeight: 900,
              fontFamily: "'Sora', system-ui",
              color: isLocked ? 'rgba(255,255,255,0.3)' : '#1a1200',
              cursor: isLocked ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.8rem',
              boxShadow: isLocked ? 'none' : '0 12px 32px rgba(255,179,0,0.35)',
              transition: 'all 0.3s',
            }}
          >
            {isLocked ? (
              <>
                <Lock size={24} />
                Desbloquea completando Quiz {currentLevel.id - 1}
              </>
            ) : (
              <>
                <Play size={26} />
                COMENZAR QUIZ
              </>
            )}
          </motion.button>

          {/* NIVEL GRANDE - CENTERPIECE */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{
              background: isLocked
                ? 'rgba(121,134,203,0.08)'
                : 'linear-gradient(145deg, rgba(124,58,237,0.3) 0%, rgba(93,173,226,0.15) 100%)',
              border: isLocked
                ? '2px solid rgba(121,134,203,0.2)'
                : '2px solid rgba(124,58,237,0.5)',
              borderRadius: '40px',
              padding: '3rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.5rem',
              position: 'relative',
              overflow: 'hidden',
              minHeight: '320px',
              justifyContent: 'center',
            }}
          >
            {/* Decoración de fondo */}
            <div style={{
              position: 'absolute',
              top: -100,
              right: -100,
              width: 300,
              height: 300,
              background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none'
            }} />

            {/* LOCK si está bloqueado */}
            {isLocked && (
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                style={{ fontSize: '5rem', zIndex: 1 }}
              >
                🔒
              </motion.div>
            )}

            {/* ICON DEL NIVEL */}
            <motion.div
              variants={itemVariants}
              animate={!isLocked ? { scale: [1, 1.1, 1] } : {}}
              transition={!isLocked ? { duration: 2, repeat: Infinity } : {}}
              style={{
                fontSize: '4rem',
                zIndex: 1,
                textShadow: !isLocked ? '0 0 30px rgba(124,58,237,0.5)' : 'none',
                opacity: isLocked ? 0.3 : 1,
              }}
            >
              {isLocked ? '🔐' : levelEmoji}
            </motion.div>

            {/* NIVEL NÚMERO */}
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div style={{
                fontFamily: "'Sora', system-ui",
                fontSize: '0.9rem',
                fontWeight: 700,
                color: 'rgba(255,255,255,0.4)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: '0.5rem'
              }}>
                {isLocked ? `Desbloquea completando Quiz ${currentLevel.id - 1}` : 'QUIZ ACTUAL'}
              </div>
              <div style={{
                fontFamily: "'Sora', system-ui",
                fontSize: '3.5rem',
                fontWeight: 900,
                background: isLocked ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #FFB300 0%, #c084fc 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: isLocked ? 'transparent' : 'transparent',
                color: isLocked ? 'rgba(255,255,255,0.3)' : undefined,
                lineHeight: 1
              }}>
                {currentLevel.id}
              </div>
            </div>

            {/* TÍTULO Y DESCRIPCIÓN */}
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div style={{
                fontFamily: "'Sora', system-ui",
                fontSize: '1.3rem',
                fontWeight: 800,
                color: isLocked ? 'rgba(255,255,255,0.4)' : 'white',
                marginBottom: '0.5rem'
              }}>
                {currentLevel.title}
              </div>
              <div style={{
                fontSize: '0.9rem',
                color: isLocked ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.6)',
                marginBottom: '1rem'
              }}>
                {currentLevel.description}
              </div>
            </div>

            {/* DETALLES DEL NIVEL */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              width: '100%',
              zIndex: 1
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>📝</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.3rem' }}>PREGUNTAS</div>
                <div style={{
                  fontFamily: "'Sora', system-ui",
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  color: isLocked ? 'rgba(255,255,255,0.3)' : '#FFB300'
                }}>
                  {currentLevel.questionCount}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>⏱️</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.3rem' }}>TIEMPO</div>
                <div style={{
                  fontFamily: "'Sora', system-ui",
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  color: isLocked ? 'rgba(255,255,255,0.3)' : '#7986CB'
                }}>
                  {currentLevel.timeLimit} min
                </div>
              </div>
            </div>

            {/* DIFICULTAD */}
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.4rem' }}>DIFICULTAD</div>
              <div style={{ fontSize: '1.3rem' }}>{currentLevel.difficulty}</div>
            </div>

            {/* MEJOR PUNTUACIÓN */}
            {bestScore !== null && !isLocked && (
              <div style={{
                background: 'rgba(255,179,0,0.15)',
                border: '1px solid rgba(255,179,0,0.4)',
                borderRadius: '12px',
                padding: '0.8rem 1.2rem',
                textAlign: 'center',
                width: '100%',
                zIndex: 1
              }}>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,179,0,0.7)', marginBottom: '0.3rem' }}>MEJOR PUNTUACIÓN</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.5rem', fontWeight: 800, color: '#FFB300' }}>
                  {bestScore}%
                </div>
              </div>
            )}
          </motion.div>

          {/* PROGRESO GENERAL */}
          <motion.div
            variants={itemVariants}
            style={{
              background: 'rgba(121,134,203,0.06)',
              border: '1px solid rgba(121,134,203,0.15)',
              borderRadius: '20px',
              padding: '1.5rem',
              textAlign: 'center'
            }}
          >
            <div style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.5)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '1rem'
            }}>
              Progreso General
            </div>

            <div style={{
              fontFamily: "'Sora', system-ui",
              fontSize: '2rem',
              fontWeight: 900,
              color: '#FFB300',
              marginBottom: '0.8rem'
            }}>
              {completedLevels} / {totalLevels}
            </div>

            <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.8rem' }}>
              <motion.div
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #FFB300 0%, #c084fc 100%)',
                  borderRadius: '99px'
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>

            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
              {progressPercentage}% completado
            </div>
          </motion.div>

        </div>
      </motion.div>

      <BottomNav
        currentView="level"
        showSearch={false}
        onHome={() => setCurrentView('selector')}
        onSearch={() => {}}
        onStats={() => setCurrentView('progression')}
        onProfile={() => setCurrentView('profile')}
      />
    </>
  );
};
