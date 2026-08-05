export const MAX_ROUND_SCORE = 5000;

export function calculateScore(distanceKm: number): number {
  if (distanceKm <= 0) return MAX_ROUND_SCORE;

  // Decaimiento exponencial: cada 500 km conserva un 50 % de los puntos.
  // Así se premia mucho la precisión, pero una respuesta lejana aún puntúa.
  const score = MAX_ROUND_SCORE * 2 ** (-distanceKm / 500);
  return Math.max(0, Math.round(score));
}
