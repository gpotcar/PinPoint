import { describe, expect, it } from 'vitest';
import { streetViewLocations } from '../data/streetViewLocations';
import {
  createStreetViewLocationRequest,
  createFixedStreetViewRound,
  findAvailableStreetViewRound,
  StreetViewLookupError,
} from '../services/streetViewService';
import { createStreetViewPanoramaOptions } from '../hooks/useStreetViewPanorama';
import type { StreetViewLocation } from '../types/streetView';
import {
  canConfirmStreetViewGuess,
  createStreetViewRoundResult,
  selectStreetViewLocations,
} from './streetViewGame';

const firstLocation = streetViewLocations[0];

function createRound(location: StreetViewLocation = firstLocation) {
  return createFixedStreetViewRound(location, `pano-${location.id}`, 40.4168, -3.7038);
}

describe('Street View round selection', () => {
  it('shuffles without repetitions or mutating the catalog', () => {
    const originalIds = streetViewLocations.map(({ id }) => id);
    const selection = selectStreetViewLocations(streetViewLocations, () => 0.31);
    expect(selection).toHaveLength(streetViewLocations.length);
    expect(new Set(selection.map(({ id }) => id)).size).toBe(selection.length);
    expect(streetViewLocations.map(({ id }) => id)).toEqual(originalIds);
  });

  it('requests only official Google panoramas', () => {
    const mapsLibrary = {
      StreetViewPreference: { NEAREST: 'nearest' },
      StreetViewSource: { GOOGLE: 'google' },
    } as unknown as google.maps.StreetViewLibrary;
    const request = createStreetViewLocationRequest(firstLocation, mapsLibrary);

    expect(request.radius).toBe(100);
    expect(request.preference).toBe('nearest');
    expect(request.sources).toEqual(['google']);
  });

  it('discards unavailable panoramas and resolves the next location', async () => {
    const first = streetViewLocations[0];
    const second = streetViewLocations[1];
    const resolver = async (location: StreetViewLocation) => {
      if (location.id === first.id) {
        throw new StreetViewLookupError('Sin cobertura', 'ZERO_RESULTS');
      }
      return createRound(location);
    };

    const result = await findAvailableStreetViewRound([first, second], new Set(), resolver);
    expect(result.round.location.id).toBe(second.id);
    expect(result.rejectedLocationIds).toEqual([first.id]);
  });
});

describe('Street View result integrity', () => {
  it('does not allow confirming before a marker exists', () => {
    expect(canConfirmStreetViewGuess(null)).toBe(false);
    expect(canConfirmStreetViewGuess({ latitude: 1, longitude: 2 })).toBe(true);
  });

  it('freezes the exact panorama coordinates at round creation', () => {
    const round = createRound();
    expect(Object.isFrozen(round)).toBe(true);
    expect(round.correctLatitude).toBe(40.4168);
    expect(round.correctLongitude).toBe(-3.7038);
  });

  it('keeps scoring coordinates unchanged when the player rotates the panorama', () => {
    const round = createRound();
    const options = createStreetViewPanoramaOptions(round);
    if (options.pov) options.pov.heading = 280;

    const result = createStreetViewRoundResult(round, { latitude: 40.4168, longitude: -3.7038 });
    expect(round.heading).toBe(firstLocation.heading);
    expect(round.correctLatitude).toBe(40.4168);
    expect(result.distanceKm).toBe(0);
    expect(result.points).toBe(5000);
  });
});
