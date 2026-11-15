// ==================== CONFIGURACIÓN DE NIVELES ====================
export const LEVELS_CONFIG = {
  maxLevel: 50,
  baseXpPerLevel: 300,
  xpMultiplier: 1.15, // Cada nivel requiere 15% más XP
};

export const getLevelThreshold = (level) => {
  if (level === 1) return 0;
  let totalXp = 0;
  for (let i = 1; i < level; i++) {
    const xpForLevel = Math.floor(LEVELS_CONFIG.baseXpPerLevel * Math.pow(LEVELS_CONFIG.xpMultiplier, i - 1));
    totalXp += xpForLevel;
  }
  return totalXp;
};

export const getXpForLevel = (level) => {
  return Math.floor(LEVELS_CONFIG.baseXpPerLevel * Math.pow(LEVELS_CONFIG.xpMultiplier, level - 1));
};

// ==================== SISTEMA DE BADGES/LOGROS ====================
export const BADGES = [
  // INICIO
  { id: 'primer_paso', name: 'Primer Paso', description: 'Completa tu primer test', icon: '🎯', rarity: 'common', requirementType: 'testCount', requirementValue: 1, color: '#7986CB' },
  { id: 'estudiante_dedicado', name: 'Estudiante Dedicado', description: 'Completa 10 tests', icon: '📚', rarity: 'common', requirementType: 'testCount', requirementValue: 10, color: '#7986CB' },
  { id: 'aspirante_serio', name: 'Aspirante Serio', description: 'Completa 50 tests', icon: '🎓', rarity: 'uncommon', requirementType: 'testCount', requirementValue: 50, color: '#0284c7' },
  { id: 'maestro_simulador', name: 'Maestro Simulador', description: 'Completa 200 tests', icon: '🏆', rarity: 'rare', requirementType: 'testCount', requirementValue: 200, color: '#FFB300' },

  // RACHA
  { id: 'racha_iniciada', name: 'Fuego Encendido', description: 'Consigue 3 días de racha', icon: '🔥', rarity: 'common', requirementType: 'streak', requirementValue: 3, color: '#f87171' },
  { id: 'racha_semana', name: 'Una Semana Entera', description: 'Mantén 7 días de racha', icon: '📅', rarity: 'uncommon', requirementType: 'streak', requirementValue: 7, color: '#f87171' },
  { id: 'racha_mes', name: 'Mes de Fuego', description: 'Mantén 30 días de racha', icon: '🌋', rarity: 'rare', requirementType: 'streak', requirementValue: 30, color: '#FFB300' },
  { id: 'racha_leyenda', name: 'Leyenda de la Racha', description: 'Mantén 100 días de racha', icon: '⚡', rarity: 'epic', requirementType: 'streak', requirementValue: 100, color: '#c084fc' },

  // PRECISIÓN
  { id: 'primer_100', name: 'Perfeccionista', description: 'Obtén un 100% en un test', icon: '💯', rarity: 'uncommon', requirementType: 'perfectScore', requirementValue: 1, color: '#4ade80' },
  { id: 'cinco_100', name: 'Impecable', description: 'Obtén 5 tests con 100%', icon: '✨', rarity: 'rare', requirementType: 'perfectScore', requirementValue: 5, color: '#FFB300' },
  { id: 'diez_100', name: 'Deidad Académica', description: 'Obtén 10 tests con 100%', icon: '👑', rarity: 'epic', requirementType: 'perfectScore', requirementValue: 10, color: '#c084fc' },

  // PROMEDIO
  { id: 'promedio_50', name: 'Aprobación Segura', description: 'Consigue 50% de promedio', icon: '📈', rarity: 'common', requirementType: 'avgScore', requirementValue: 50, color: '#7986CB' },
  { id: 'promedio_70', name: 'Muy Bien', description: 'Consigue 70% de promedio', icon: '🎯', rarity: 'uncommon', requirementType: 'avgScore', requirementValue: 70, color: '#0284c7' },
  { id: 'promedio_85', name: 'Excelencia', description: 'Consigue 85% de promedio', icon: '🌟', rarity: 'rare', requirementType: 'avgScore', requirementValue: 85, color: '#FFB300' },

  // VELOCIDAD
  { id: 'rapido_10_min', name: 'Relámpago', description: 'Completa un test en 10 minutos', icon: '⚡', rarity: 'uncommon', requirementType: 'fastComplete', requirementValue: 10, color: '#0284c7' },
  { id: 'rapido_5_min', name: 'Supersónico', description: 'Completa un test en 5 minutos', icon: '🚀', rarity: 'rare', requirementType: 'fastComplete', requirementValue: 5, color: '#FFB300' },

  // MODOS
  { id: 'flashcard_maestro', name: 'Flashcard Maestro', description: 'Completa 30 tests en modo Flashcard', icon: '🃏', rarity: 'uncommon', requirementType: 'flashcardCount', requirementValue: 30, color: '#0284c7' },
  { id: 'oficial_conquistador', name: 'Conquistador Oficial', description: 'Completa 10 Simulacros Oficiales', icon: '🏅', rarity: 'rare', requirementType: 'officialCount', requirementValue: 10, color: '#FFB300' },
  { id: 'psico_experto', name: 'Experto Psicotécnico', description: 'Completa 20 tests psicotécnicos', icon: '🧩', rarity: 'uncommon', requirementType: 'psicoCount', requirementValue: 20, color: '#0284c7' },

  // CORRECCIONES
  { id: 'reparador', name: 'Reparador', description: 'Aprueba 10 preguntas que antes habías fallado', icon: '🔧', rarity: 'uncommon', requirementType: 'questionsFixed', requirementValue: 10, color: '#0284c7' },
  { id: 'maestro_correcciones', name: 'Maestro de Correcciones', description: 'Aprueba 50 preguntas que antes habías fallado', icon: '🎨', rarity: 'rare', requirementType: 'questionsFixed', requirementValue: 50, color: '#FFB300' },

  // NIVEL
  { id: 'nivel_10', name: 'Decano', description: 'Alcanza nivel 10', icon: '🎖️', rarity: 'uncommon', requirementType: 'level', requirementValue: 10, color: '#0284c7' },
  { id: 'nivel_25', name: 'Sabio', description: 'Alcanza nivel 25', icon: '🧙', rarity: 'rare', requirementType: 'level', requirementValue: 25, color: '#FFB300' },
  { id: 'nivel_50', name: 'Leyenda', description: 'Alcanza nivel 50', icon: '🐉', rarity: 'epic', requirementType: 'level', requirementValue: 50, color: '#c084fc' },
];

export const BADGE_RARITIES = {
  common: { color: '#7986CB', bg: 'rgba(121,134,203,0.15)', border: 'rgba(121,134,203,0.4)' },
  uncommon: { color: '#0284c7', bg: 'rgba(2,132,199,0.15)', border: 'rgba(2,132,199,0.4)' },
  rare: { color: '#FFB300', bg: 'rgba(255,179,0,0.15)', border: 'rgba(255,179,0,0.4)' },
  epic: { color: '#c084fc', bg: 'rgba(192,132,252,0.15)', border: 'rgba(192,132,252,0.4)' },
};

// ==================== CÁLCULO DE XP ====================
export const calculateTestXP = (testResult, testType, timeSpent, testDuration) => {
  let baseXp = 50;

  // Bonus por porcentaje (0-50 XP)
  const percentBonus = Math.floor((testResult.percentage / 100) * 50);

  // Bonus por tipo de test
  let typeBonus = 0;
  if (testType === 'official') typeBonus = 100; // Simulacro oficial da más
  if (testType === 'psico') typeBonus = 75;
  if (testType === 'failed') typeBonus = 50; // Repaso de falladas

  // Bonus por velocidad (0-30 XP)
  const timeRatio = timeSpent / testDuration;
  let speedBonus = 0;
  if (timeRatio < 0.5) speedBonus = 30;
  else if (timeRatio < 0.75) speedBonus = 20;
  else if (timeRatio < 0.9) speedBonus = 10;

  // Bonus perfeccionista (50 XP si es 100%)
  const perfectBonus = testResult.percentage === 100 ? 50 : 0;

  return baseXp + percentBonus + typeBonus + speedBonus + perfectBonus;
};

export const getStreakXPBonus = (streak) => {
  if (streak < 3) return 0;
  if (streak < 7) return Math.floor((streak - 2) * 10); // 10, 20, 30...
  if (streak < 30) return Math.floor((streak - 2) * 15); // Aumenta progresivamente
  return Math.floor((streak - 2) * 25); // Megabonus después de 30 días
};

export const calculateLevelFromXP = (totalXp) => {
  for (let level = LEVELS_CONFIG.maxLevel; level >= 1; level--) {
    if (totalXp >= getLevelThreshold(level)) {
      return level;
    }
  }
  return 1;
};

export const getXpProgressToNextLevel = (totalXp) => {
  const currentLevel = calculateLevelFromXP(totalXp);
  const currentLevelThreshold = getLevelThreshold(currentLevel);
  const nextLevelThreshold = getLevelThreshold(currentLevel + 1);

  return {
    currentLevel,
    currentXp: totalXp - currentLevelThreshold,
    xpNeeded: nextLevelThreshold - currentLevelThreshold,
    percentage: Math.round(((totalXp - currentLevelThreshold) / (nextLevelThreshold - currentLevelThreshold)) * 100),
  };
};

// ==================== NIVELES DEL JUEGO ====================
export const generateGameLevels = (totalQuestions) => {
  const levels = [];
  const totalLevels = 50;
  const questionsPerLevel = Math.ceil(totalQuestions / totalLevels);

  const levelThemes = [
    { name: 'Primeros Pasos', desc: 'Introducción a conceptos básicos', difficulty: '⭐' },
    { name: 'Fundamentos', desc: 'Consolidación de bases esenciales', difficulty: '⭐' },
    { name: 'Conceptos Clave', desc: 'Domina los temas principales', difficulty: '⭐⭐' },
    { name: 'Aplicación Práctica', desc: 'Aplicación de conocimientos', difficulty: '⭐⭐' },
    { name: 'Profundización', desc: 'Profundiza en detalles importantes', difficulty: '⭐⭐' },
    { name: 'Desafío Intermedio', desc: 'Prueba tu comprensión', difficulty: '⭐⭐⭐' },
    { name: 'Casos Complejos', desc: 'Resuelve situaciones complejas', difficulty: '⭐⭐⭐' },
    { name: 'Expertise', desc: 'Demuestra tu dominio', difficulty: '⭐⭐⭐' },
    { name: 'Maestría', desc: 'Nivel de experto absoluto', difficulty: '⭐⭐⭐⭐' },
    { name: 'Leyenda', desc: 'Solo los mejores llegan aquí', difficulty: '⭐⭐⭐⭐' },
  ];

  for (let i = 1; i <= totalLevels; i++) {
    const themeIndex = Math.floor((i - 1) / 5) % levelThemes.length;
    const theme = levelThemes[themeIndex];
    const questionsInLevel = Math.min(questionsPerLevel, Math.max(10, questionsPerLevel + Math.floor(Math.random() * 5) - 2));

    levels.push({
      id: i,
      name: `Nivel ${i}`,
      title: theme.name,
      description: theme.desc,
      difficulty: theme.difficulty,
      questionCount: questionsInLevel,
      timeLimit: Math.round(questionsInLevel * 1.5), // 1.5 min por pregunta
      unlocked: false,
      completed: false,
      bestScore: null,
      attempts: 0,
    });
  }

  return levels;
};

export const getCurrentLevel = (userLevel, allLevels) => {
  if (!allLevels || allLevels.length === 0) return null;
  return allLevels.find(l => l.id === userLevel) || allLevels[0];
};

export const getUnlockedLevels = (userLevel, allLevels) => {
  if (!allLevels) return [];
  return allLevels.filter(l => l.id <= userLevel);
};

export const getNextUnlockedLevel = (userLevel, allLevels) => {
  if (!allLevels) return null;
  const unlockedLevels = getUnlockedLevels(userLevel, allLevels);
  return unlockedLevels[unlockedLevels.length - 1] || null;
};
