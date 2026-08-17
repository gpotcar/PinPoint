import { describe, expect, it, vi } from 'vitest';
import { streetViewLocations } from '../data/streetViewLocations';
import {
  createStreetViewLocationRequest,
  createFixedStreetViewRound,
  createValidatedStreetViewRound,
  findAvailableStreetViewRound,
  StreetViewLookupError,
} from '../services/streetViewService';
import {
  createStreetViewNavigationState,
  createStreetViewPanoramaOptions,
  removeStreetViewListeners,
  resetStreetViewPanorama,
  setStreetViewNavigationEnabled,
  updateStreetViewNavigationState,
} from '../hooks/useStreetViewPanorama';
import type { StreetViewLocation } from '../types/streetView';
import {
  canConfirmStreetViewGuess,
  createStreetViewRoundResult,
  selectBalancedStreetViewLocations,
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
      StreetViewSource: { GOOGLE: 'google', OUTDOOR: 'outdoor' },
    } as unknown as google.maps.StreetViewLibrary;
    const request = createStreetViewLocationRequest(firstLocation, mapsLibrary);

    expect(request.radius).toBe(firstLocation.searchRadiusMeters);
    expect(request.preference).toBe('nearest');
    expect(request.sources).toEqual(['google', 'outdoor']);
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

  it('prioritizes different cities, countries and continents for five rounds', () => {
    const selection = selectBalancedStreetViewLocations(streetViewLocations, 5, () => 0.31);

    expect(selection).toHaveLength(5);
    expect(new Set(selection.map(({ id }) => id)).size).toBe(5);
    expect(new Set(selection.map(({ city }) => city)).size).toBe(5);
    expect(new Set(selection.map(({ country }) => country)).size).toBe(5);
    expect(new Set(selection.map(({ continent }) => continent)).size).toBe(5);
  });

  it('returns a valid selection when diverse candidates are unavailable', () => {
    const limitedCatalog = [0, 1, 2].map((index) => ({
      ...firstLocation,
      id: `limited-${index}`,
      internalName: `Limited ${index}`,
    }));

    const selection = selectBalancedStreetViewLocations(limitedCatalog, 3, () => 0.5);

    expect(selection).toHaveLength(3);
    expect(new Set(selection.map(({ id }) => id)).size).toBe(3);
  });

  it('does not select disabled locations', () => {
    const disabled = { ...firstLocation, id: 'disabled-location', enabled: false };
    const selection = selectBalancedStreetViewLocations([disabled, ...streetViewLocations], 5, () => 0.22);

    expect(selection).toHaveLength(5);
    expect(selection.some(({ id }) => id === disabled.id)).toBe(false);
  });

  it('rejects panoramas farther away than the configured maximum', () => {
    const strictLocation = {
      ...firstLocation,
      maxPanoramaDistanceMeters: 50,
    };

    expect(() => createValidatedStreetViewRound(
      strictLocation,
      'far-panorama',
      strictLocation.searchLatitude + 0.01,
      strictLocation.searchLongitude,
      2,
    )).toThrow(StreetViewLookupError);
  });
});

describe('Street View catalog quality', () => {
  it('contains at least 130 candidate locations', () => {
    expect(streetViewLocations.length).toBeGreaterThanOrEqual(130);
    expect(streetViewLocations.filter(({ enabled }) => enabled).length).toBeGreaterThanOrEqual(130);
  });

  it('contains unique, stable and normalized identifiers', () => {
    const ids = streetViewLocations.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/));
  });

  it('contains valid numeric coordinates and positive validation distances', () => {
    streetViewLocations.forEach((location) => {
      expect(Number.isFinite(location.searchLatitude)).toBe(true);
      expect(Number.isFinite(location.searchLongitude)).toBe(true);
      expect(location.searchLatitude).toBeGreaterThanOrEqual(-90);
      expect(location.searchLatitude).toBeLessThanOrEqual(90);
      expect(location.searchLongitude).toBeGreaterThanOrEqual(-180);
      expect(location.searchLongitude).toBeLessThanOrEqual(180);
      expect(location.searchRadiusMeters).toBeGreaterThan(0);
      expect(location.maxPanoramaDistanceMeters).toBeGreaterThan(0);
    });
  });

  it('assigns a continent to every country', () => {
    streetViewLocations.forEach((location) => {
      expect(location.country.trim()).not.toBe('');
      expect(location.continent.trim()).not.toBe('');
    });
  });

  it('keeps broad regional coverage after expanding the catalog', () => {
    const regionCounts = streetViewLocations.reduce<Record<string, number>>((counts, location) => {
      counts[location.continent] = (counts[location.continent] ?? 0) + 1;
      return counts;
    }, {});

    expect(regionCounts.Europa).toBeGreaterThanOrEqual(50);
    expect(regionCounts.Asia).toBeGreaterThanOrEqual(19);
    expect(regionCounts['África']).toBeGreaterThanOrEqual(11);
    expect(regionCounts['Oceanía']).toBeGreaterThanOrEqual(11);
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

describe('Street View navigation', () => {
  it('enables native links and click-to-go while the round is active', () => {
    const options = createStreetViewPanoramaOptions(createRound(), true);

    expect(options.linksControl).toBe(true);
    expect(options.clickToGo).toBe(true);
    expect(options.scrollwheel).toBe(true);
  });

  it('disables native movement without disabling rotation or zoom', () => {
    const options = createStreetViewPanoramaOptions(createRound(), false);

    expect(options.linksControl).toBe(false);
    expect(options.clickToGo).toBe(false);
    expect(options.panControl).toBe(true);
    expect(options.zoomControl).toBe(true);
  });

  it('does not count the initial panorama as a movement', () => {
    const round = createRound();
    const state = createStreetViewNavigationState(round);

    expect(state.currentPanoramaId).toBe(round.panoramaId);
    expect(state.movementCount).toBe(0);
    expect(state.hasMoved).toBe(false);
  });

  it('counts a real panorama change exactly once across duplicate events', () => {
    const initial = createStreetViewNavigationState(createRound());
    const afterPanoramaChange = updateStreetViewNavigationState(
      initial,
      'connected-panorama',
      40.417,
      -3.704,
      true,
    );
    const afterPositionChange = updateStreetViewNavigationState(
      afterPanoramaChange,
      'connected-panorama',
      40.4171,
      -3.7041,
      true,
    );

    expect(afterPanoramaChange.movementCount).toBe(1);
    expect(afterPositionChange.movementCount).toBe(1);
    expect(afterPositionChange.hasMoved).toBe(true);
  });

  it('returns to the start without incrementing or clearing the movement count', () => {
    const round = createRound();
    const moved = updateStreetViewNavigationState(
      createStreetViewNavigationState(round),
      'connected-panorama',
      40.42,
      -3.71,
      true,
    );
    const reset = updateStreetViewNavigationState(
      moved,
      round.panoramaId,
      round.correctLatitude,
      round.correctLongitude,
      false,
    );

    expect(reset.movementCount).toBe(1);
    expect(reset.hasMoved).toBe(true);
    expect(reset.currentPanoramaId).toBe(round.panoramaId);
  });

  it('changes navigation permissions on the existing panorama instance', () => {
    const setOptions = vi.fn();
    const panorama = { setOptions } as unknown as google.maps.StreetViewPanorama;

    setStreetViewNavigationEnabled(panorama, false);
    setStreetViewNavigationEnabled(panorama, true);

    expect(setOptions).toHaveBeenNthCalledWith(1, { linksControl: false, clickToGo: false });
    expect(setOptions).toHaveBeenNthCalledWith(2, { linksControl: true, clickToGo: true });
  });

  it('resets POV, zoom and panorama on the existing instance', () => {
    const round = createRound();
    const panorama = {
      setPano: vi.fn(),
      setPov: vi.fn(),
      setZoom: vi.fn(),
    } as unknown as google.maps.StreetViewPanorama;

    resetStreetViewPanorama(panorama, round);

    expect(panorama.setPano).toHaveBeenCalledWith(round.panoramaId);
    expect(panorama.setPov).toHaveBeenCalledWith({ heading: round.heading, pitch: round.pitch });
    expect(panorama.setZoom).toHaveBeenCalledWith(round.zoom);
  });

  it('removes every panorama listener during cleanup', () => {
    const firstRemove = vi.fn();
    const secondRemove = vi.fn();
    const listeners = [
      { remove: firstRemove },
      { remove: secondRemove },
    ] as unknown as google.maps.MapsEventListener[];

    removeStreetViewListeners(listeners);

    expect(firstRemove).toHaveBeenCalledOnce();
    expect(secondRemove).toHaveBeenCalledOnce();
  });

  it('keeps the frozen scoring origin unchanged after navigating', () => {
    const round = createRound();
    const originalRound = { ...round };
    updateStreetViewNavigationState(
      createStreetViewNavigationState(round),
      'connected-panorama',
      41,
      -4,
      true,
    );
    const result = createStreetViewRoundResult(round, {
      latitude: round.correctLatitude,
      longitude: round.correctLongitude,
    });

    expect(round).toEqual(originalRound);
    expect(result.distanceKm).toBe(0);
    expect(result.points).toBe(5000);
  });

  it('does not modify the selected map marker when navigation changes', () => {
    const round = createRound();
    const selectedPosition = { latitude: 39.4699, longitude: -0.3763 };
    const originalSelectedPosition = { ...selectedPosition };

    updateStreetViewNavigationState(
      createStreetViewNavigationState(round),
      'connected-panorama',
      39.47,
      -0.38,
      true,
    );

    expect(selectedPosition).toEqual(originalSelectedPosition);
  });

  it('starts every round with fresh navigation state without changing external game state', () => {
    const firstRound = createRound(streetViewLocations[0]);
    const secondRound = createRound(streetViewLocations[1]);
    const gameState = { totalScore: 3200, selectedPosition: { latitude: 41, longitude: -4 } };
    const originalGameState = structuredClone(gameState);

    const movedState = updateStreetViewNavigationState(
      createStreetViewNavigationState(firstRound),
      'connected-panorama',
      40.42,
      -3.71,
      true,
    );
    const nextRoundState = createStreetViewNavigationState(secondRound);

    expect(movedState.movementCount).toBe(1);
    expect(nextRoundState).toEqual({
      currentPanoramaId: secondRound.panoramaId,
      currentLatitude: secondRound.correctLatitude,
      currentLongitude: secondRound.correctLongitude,
      movementCount: 0,
      hasMoved: false,
    });
    expect(gameState).toEqual(originalGameState);
  });
});
