import type { Location } from '../types';

export function selectRandomLocations(
  source: readonly Location[],
  count: number,
  random: () => number = Math.random,
): Location[] {
  if (count > source.length) throw new Error('No hay suficientes ubicaciones únicas.');
  if (count < 0) throw new Error('La cantidad no puede ser negativa.');

  const shuffled = [...source];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled.slice(0, count);
}
