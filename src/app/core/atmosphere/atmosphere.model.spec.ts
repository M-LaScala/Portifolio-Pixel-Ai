import {
  Atmosphere,
  SEASONS,
  atmosphereKey,
  coerceWeather,
  isAtmosphere,
  isWeatherPossible,
  possibleWeathers,
  rollAtmosphere
} from './atmosphere.model';

/** Small deterministic PRNG so the tests are reproducible. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('atmosphere rules', () => {
  it('only snows in winter and never rains or storms in winter', () => {
    for (const season of SEASONS) {
      expect(isWeatherPossible('snow', season)).toBe(season === 'winter');
    }
    expect(isWeatherPossible('rain', 'winter')).toBe(false);
    expect(isWeatherPossible('storm', 'winter')).toBe(false);
  });

  it('always offers clear skies', () => {
    for (const season of SEASONS) {
      expect(possibleWeathers(season)).toContain('clear');
    }
  });

  it('coerces impossible weather to a valid one', () => {
    expect(coerceWeather('snow', 'summer')).not.toBe('snow');
    expect(coerceWeather('rain', 'winter')).toBe('snow');
    expect(coerceWeather('fog', 'winter')).toBe('fog');
  });

  it('rolls only coherent combinations', () => {
    const random = seeded(42);
    for (let i = 0; i < 500; i++) {
      expect(isAtmosphere(rollAtmosphere(random))).toBe(true);
    }
  });

  it('never repeats the previous visit', () => {
    const random = seeded(7);
    let previous: Atmosphere = rollAtmosphere(random);
    for (let i = 0; i < 200; i++) {
      const next = rollAtmosphere(random, previous);
      expect(atmosphereKey(next)).not.toBe(atmosphereKey(previous));
      previous = next;
    }
  });

  it('rejects malformed stored values', () => {
    expect(isAtmosphere(null)).toBe(false);
    expect(isAtmosphere({ time: 'day', season: 'summer', weather: 'snow' })).toBe(false);
    expect(isAtmosphere({ time: 'noon', season: 'summer', weather: 'clear' })).toBe(false);
  });
});
