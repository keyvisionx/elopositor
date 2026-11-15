export function shuffleArray(array) {
  let shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function shuffleOptions(q) {
  let opcionesMezcladas = q.opciones.map((texto, index) => ({ texto, esCorrecta: index === q.correcta }));
  for (let i = opcionesMezcladas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opcionesMezcladas[i], opcionesMezcladas[j]] = [opcionesMezcladas[j], opcionesMezcladas[i]];
  }
  const nuevaCorrecta = opcionesMezcladas.findIndex(opt => opt.esCorrecta);
  return { ...q, opciones: opcionesMezcladas.map(opt => opt.texto), correcta: nuevaCorrecta };
}
