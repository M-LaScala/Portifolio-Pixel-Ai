import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { localStore } from '../platform/storage';
import {
  Atmosphere,
  SEASONS,
  Season,
  TimeOfDay,
  Weather,
  coerceWeather,
  isAtmosphere,
  possibleWeathers,
  rollAtmosphere
} from './atmosphere.model';

const LAST_KEY = 'atmosphere:last';
const SEEN_KEY = 'atmosphere:seen-seasons';

/**
 * Owns the living world's state. A new combination is rolled on every visit (never repeating the
 * previous visit); manual changes from the almanac only last for the current session.
 */
@Injectable({ providedIn: 'root' })
export class AtmosphereService {
  private readonly i18n = inject(I18nService);

  readonly current = signal<Atmosphere>(this.rollForVisit());
  readonly time = computed(() => this.current().time);
  readonly season = computed(() => this.current().season);
  readonly weather = computed(() => this.current().weather);
  readonly availableWeathers = computed(() => possibleWeathers(this.season()));

  /** Seasons seen across all visits — feeds the "four seasons" achievement. */
  readonly seenSeasons = signal<Season[]>(localStore.getJson<Season[]>(SEEN_KEY, []).filter((s) => SEASONS.includes(s)));

  /** Incremented on every manual change, so listeners can tell user actions from the initial roll. */
  readonly manualChanges = signal(0);

  readonly forecast = computed(() => {
    const { season, time, weather } = this.current();
    const d = this.i18n.dict().atmosphere;
    return `${d.season[season]} · ${d.time[time]} · ${d.weather[weather]}`.toLowerCase();
  });

  constructor() {
    effect(() => {
      const season = this.season();
      const seen = this.seenSeasons();
      if (!seen.includes(season)) {
        const next = [...seen, season];
        this.seenSeasons.set(next);
        localStore.setJson(SEEN_KEY, next);
      }
    });
    effect(() => document.documentElement.setAttribute('data-season', this.season()));
    effect(() => document.documentElement.setAttribute('data-time', this.time()));
  }

  setSeason(season: Season): void {
    this.apply({ ...this.current(), season, weather: coerceWeather(this.weather(), season) });
  }

  setTime(time: TimeOfDay): void {
    this.apply({ ...this.current(), time });
  }

  setWeather(weather: Weather): void {
    if (!this.availableWeathers().includes(weather)) return;
    this.apply({ ...this.current(), weather });
  }

  reroll(): void {
    this.apply(rollAtmosphere(Math.random, this.current()));
  }

  private apply(next: Atmosphere): void {
    this.current.set(next);
    this.manualChanges.update((n) => n + 1);
  }

  private rollForVisit(): Atmosphere {
    const stored = localStore.getJson<unknown>(LAST_KEY, null);
    const previous = isAtmosphere(stored) ? stored : null;
    const next = rollAtmosphere(Math.random, previous);
    localStore.setJson(LAST_KEY, next);
    return next;
  }
}
