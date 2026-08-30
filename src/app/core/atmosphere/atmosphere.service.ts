import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  Atmosphere,
  Season,
  TimeOfDay,
  WeatherEvent,
  compatibleWeatherEvents,
  isAtmosphere,
  isWeatherCompatible,
  randomAtmosphere
} from './atmosphere.types';

const AUTO_KEY = 'pixel-portfolio:atmosphere:auto';
const VALUE_KEY = 'pixel-portfolio:atmosphere:value';

/**
 * Drives the "living world" of the portfolio: the current time of day, season and
 * weather event. In automatic mode a fresh, coherent combination is rolled every
 * time the visitor opens the site; manual choices are persisted and take over.
 */
@Injectable({ providedIn: 'root' })
export class AtmosphereService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly initial = this.resolveInitial();

  readonly time = signal<TimeOfDay>(this.initial.time);
  readonly season = signal<Season>(this.initial.season);
  readonly weather = signal<WeatherEvent>(this.initial.weather);
  readonly auto = signal<boolean>(this.initial.auto);

  readonly current = computed<Atmosphere>(() => ({
    time: this.time(),
    season: this.season(),
    weather: this.weather()
  }));

  /** Weather options compatible with the currently selected time + season. */
  readonly availableWeather = computed<WeatherEvent[]>(() =>
    compatibleWeatherEvents(this.time(), this.season())
  );

  constructor() {
    // Reflect the current atmosphere onto <html data-time data-season data-weather>
    // so the whole app can theme itself purely through CSS attribute selectors.
    effect(() => {
      const atmosphere = this.current();
      if (!this.isBrowser) return;
      const root = document.documentElement;
      root.setAttribute('data-time', atmosphere.time);
      root.setAttribute('data-season', atmosphere.season);
      root.setAttribute('data-weather', atmosphere.weather);
    });

    effect(() => {
      const auto = this.auto();
      if (!this.isBrowser) return;
      localStorage.setItem(AUTO_KEY, String(auto));
      if (!auto) {
        localStorage.setItem(VALUE_KEY, JSON.stringify(this.current()));
      }
    });
  }

  /** Rolls a brand-new coherent combination and switches to automatic mode. */
  randomize(): void {
    const next = randomAtmosphere();
    this.time.set(next.time);
    this.season.set(next.season);
    this.weather.set(next.weather);
  }

  enableAuto(): void {
    this.auto.set(true);
    this.randomize();
  }

  setTime(time: TimeOfDay): void {
    this.auto.set(false);
    this.time.set(time);
    this.ensureWeatherIsCompatible();
  }

  setSeason(season: Season): void {
    this.auto.set(false);
    this.season.set(season);
    this.ensureWeatherIsCompatible();
  }

  setWeather(weather: WeatherEvent): void {
    if (!isWeatherCompatible(weather, this.time(), this.season())) return;
    this.auto.set(false);
    this.weather.set(weather);
  }

  private ensureWeatherIsCompatible(): void {
    if (isWeatherCompatible(this.weather(), this.time(), this.season())) return;
    const [fallback] = compatibleWeatherEvents(this.time(), this.season());
    this.weather.set(fallback ?? 'clear');
  }

  private resolveInitial(): Atmosphere & { auto: boolean } {
    if (!this.isBrowser) {
      return { time: 'day', season: 'spring', weather: 'sun', auto: true };
    }

    const savedAuto = localStorage.getItem(AUTO_KEY);
    const auto = savedAuto === null ? true : savedAuto === 'true';

    if (!auto) {
      const raw = localStorage.getItem(VALUE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (isAtmosphere(parsed)) {
            return { ...parsed, auto: false };
          }
        } catch {
          // Ignore corrupted storage and fall through to a fresh random roll.
        }
      }
    }

    return { ...randomAtmosphere(), auto: true };
  }
}
