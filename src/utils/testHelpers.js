export const shuffleArray = (array) => {
  let shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const calculateBlockStats = (testHistory, availableBlocks) => {
  const stats = {};
  availableBlocks.filter(b => b !== 'Todos').forEach(block => {
    stats[block] = { total: 0, correct: 0, percentage: 0 };
  });

  testHistory.forEach(test => {
    if (test.blockStats) {
      Object.keys(test.blockStats).forEach(block => {
        if (stats[block]) {
          stats[block].total += test.blockStats[block].total;
          stats[block].correct += test.blockStats[block].correct;
        }
      });
    }
  });

  Object.keys(stats).forEach(block => {
    if (stats[block].total > 0) {
      stats[block].percentage = Math.round(
        (stats[block].correct / stats[block].total) * 100
      );
    }
  });

  return Object.entries(stats)
    .map(([name, data]) => ({ name, ...data }))
    .filter(block => block.total > 0)
    .sort((a, b) => b.percentage - a.percentage || b.total - a.total);
};
