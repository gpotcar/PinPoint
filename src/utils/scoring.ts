export function calculateStreetViewScore(distanceKm: number): number {
  if (!Number.isFinite(distanceKm)) return 0;
  const safeDistance = Math.max(0, distanceKm);

  // Decaimiento exponencial: conserva casi los 5.000 puntos cerca del panorama,
  // pero un error de 1.000 km reduce la ronda aproximadamente a 1.839 puntos.
  return Math.max(0, Math.round(5000 * Math.exp(-safeDistance / 1000)));
}
