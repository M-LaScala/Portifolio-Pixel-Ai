import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AchievementsService } from '../../core/achievements/achievements.service';
import { AtmosphereService } from '../../core/atmosphere/atmosphere.service';
import { AudioService } from '../../core/audio/audio.service';
import { FishingService } from '../../core/fishing/fishing.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { localStore, sessionStore } from '../../core/platform/storage';
import { SpriteRegistry } from '../sprites/sprite-registry.service';
import { LOCATIONS, LocationId, MAIN_LOCATIONS, VillagerId } from './layout';
import { Thing, ViewInsets, WorldEngine } from './world-engine';
import { FishingState } from './fishing';

const MOTION_KEY = 'reduced-motion';
const TOGGLE_REEL_KEY = 'toggle-reel';
const TALKED_KEY = 'talked';
const EXPLORED_KEY = 'explored';
const DUG_KEY = 'chest-dug';
/** Seconds a villager's speech balloon stays up. */
const SPEECH_TIME = 4200;

/** Navigation state for "go back to the world without walking anywhere" (closing a window, talking from afar). */
const STAY = { stay: true } as const;

/**
 * Angular-facing façade of the world engine: wires the router, the atmosphere, sound and
 * achievements to the canvas, and exposes a few signals the UI reacts to.
 */
@Injectable({ providedIn: 'root' })
export class WorldService {
  private readonly router = inject(Router);
  private readonly atmosphere = inject(AtmosphereService);
  private readonly audio = inject(AudioService);
  private readonly achievements = inject(AchievementsService);
  private readonly i18n = inject(I18nService);
  private readonly sprites = inject(SpriteRegistry);
  private readonly notebook = inject(FishingService);
  private engine: WorldEngine | null = null;
  private pendingTravel: { id: LocationId | null; instant: boolean } | null = null;
  private insets: ViewInsets = { right: 0, bottom: 0 };

  /** Location of the current route (null for pages outside the map, like the Sprite Lab). */
  readonly location = signal<LocationId | null>(null);
  readonly hovered = signal<LocationId | null>(null);
  readonly nearby = signal<LocationId | null>(null);
  /** A villager within reach (only when no place is). */
  readonly nearbyThing = signal<Thing | null>(null);
  /** Hovering Michael Jackson: his name tag shows. */
  readonly catHovered = signal(false);
  /** What a villager is saying (one balloon at a time). */
  readonly speech = signal<{ id: VillagerId; text: string } | null>(null);
  /** "Press E" for a villager; hidden while that villager's balloon is up (it sits there). */
  readonly thingPrompt = computed(() => {
    const thing = this.nearbyThing();
    return thing && this.speech()?.id !== thing ? thing : null;
  });
  readonly visited = signal<ReadonlySet<LocationId>>(new Set());
  readonly chestOpen = signal(false);
  readonly keyboard = signal(true);
  readonly reducedMotion = signal(this.initialMotion());
  /** "Press E" prompt: you are next to a place you are not already visiting, or by the fire with
      Matheus waiting to talk. */
  readonly prompt = computed(() => {
    const near = this.nearby();
    if (!near || this.fishing()) return null;
    if (near === 'home') return this.talking() ? null : near;
    return near !== this.location() ? near : null;
  });
  /** The fishing game at the bridge (null when the hero is not holding the rod). */
  readonly fishing = signal<FishingState | null>(null);
  /** Accessibility: in the fishing game, one press pulls and another lets go (no holding). */
  readonly toggleReel = signal(localStore.get(TOGGLE_REEL_KEY) === 'on');
  /** The notebook was opened with the rod in hand: closing it takes the rod again. */
  private backToRod = false;
  /** A conversation with Matheus is open (the dialogue box on the home screen). */
  readonly talking = signal(false);
  /** The place the hotbar marks as "here". Closing a window goes back to "/" with the hero left where
      they stand, so Home only counts while talking to Matheus or standing by the fire. */
  readonly current = computed<LocationId | null>(() => {
    const id = this.location();
    if (id !== 'home') return id;
    return this.talking() || this.nearby() === 'home' ? 'home' : null;
  });
  /** 'intro' = the full introduction (first chat of the session), 'again' = a short greeting. */
  readonly talkMode = signal<'intro' | 'again'>('intro');
  /** The visitor has walked around on their own this session: the controls hint can go. */
  readonly explored = signal(sessionStore.get(EXPLORED_KEY) === '1');
  private talked = sessionStore.get(TALKED_KEY) === '1';
  private chestDug = sessionStore.get(DUG_KEY) === '1';
  /** Which line each villager says next when you talk to them. */
  private readonly nextLine: Record<VillagerId, number> = { guard: 0, vendor: 0, dev: 0 };
  private speechTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    let first = true;
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(() => {
      const id = this.routeLocation(this.router.routerState.snapshot.root);
      // Closing a window (or talking from afar) returns to the world without walking the hero home.
      const stay = (history.state as { stay?: boolean } | null)?.stay === true;
      this.location.set(id);
      if (id) this.visit(id);
      // Leaving a place's window (or the page) brings the hero out of the cabin.
      this.engine?.exitPlace(false, id);
      // Any page puts the fishing rod away.
      if (id !== 'home') this.engine?.stopFishing();
      if (!stay) this.travel(id, first);
      if (id === 'home' && stay && this.backToRod && this.nearby() === 'fishing') this.engine?.fish();
      if (id !== 'fishing') this.backToRod = false;
      if (id !== 'home') this.endTalk();
      // Arriving at the fire starts a chat; on page load only the session's first visit does.
      else if (!stay && (!first || !this.talked)) this.openTalk();
      first = false;
    });

    effect(() => {
      const atmosphere = this.atmosphere.current();
      untracked(() => this.engine?.setAtmosphere(atmosphere));
    });
    // Read the signal first: `engine?.x(signal())` would skip the read (and the dependency) while
    // the engine does not exist yet.
    effect(() => {
      const visited = this.visited();
      this.engine?.setVisited(visited);
    });
    effect(() => {
      const open = this.chestOpen();
      this.engine?.setChestOpen(open);
    });
    effect(() => {
      const enabled = this.keyboard();
      this.engine?.setKeyboardEnabled(enabled);
    });
    effect(() => {
      const talking = this.talking();
      this.engine?.setTalking(talking);
    });
    effect(() => {
      const lang = this.i18n.lang();
      this.engine?.setLang(lang);
    });
    effect(() => {
      const reduced = this.reducedMotion();
      this.engine?.setReducedMotion(reduced);
      document.documentElement.toggleAttribute('data-reduced-motion', reduced);
    });
    effect(() => {
      if (this.atmosphere.manualChanges() > 0) untracked(() => this.achievements.unlock('weather-wizard'));
    });
    effect(() => {
      if (this.atmosphere.seenSeasons().length >= 4) untracked(() => this.achievements.unlock('four-seasons'));
    });
  }

  /** Creates the engine on a canvas. Returns a function that tears it down. */
  attach(canvas: HTMLCanvasElement, host: HTMLElement, destroyRef: DestroyRef): void {
    this.engine?.destroy();
    const engine = new WorldEngine(
      canvas,
      host,
      this.sprites,
      {
        navigate: (id) => {
          this.audio.play('click');
          this.goTo(id);
        },
        hover: (id) => this.hovered.set(id),
        nearby: (id) => this.nearby.set(id),
        achievement: (id) => {
          this.achievements.unlock(id);
          if (id === 'first-steps') this.markExplored();
        },
        sfx: (sfx) => this.audio.play(sfx),
        ambience: (ambience) => this.audio.setAmbience(ambience),
        // Walking out of the cabin closes its window.
        leftPlace: (id) => {
          if (this.location() === id) this.closeWindow();
        },
        nearbyThing: (thing) => this.nearbyThing.set(thing),
        hoverCat: (hovered) => this.catHovered.set(hovered),
        say: (id, line) => this.say(id, line),
        dug: () => {
          this.chestDug = true;
          sessionStore.set(DUG_KEY, '1');
        },
        fishing: (state) => {
          // Taking the rod: get the notebook's page ready, so its button answers at once.
          if (state && !this.fishing()) void import('../../pages/fishing/fishing').catch(() => undefined);
          this.fishing.set(state);
          if (state) this.visit('fishing');
        },
        landed: (id) => this.notebook.record(id),
        toggleReel: () => this.toggleReel()
      },
      this.atmosphere.current()
    );
    this.engine = engine;
    engine.setReducedMotion(this.reducedMotion());
    engine.setLang(this.i18n.lang());
    engine.setVisited(this.visited());
    engine.setChestDug(this.chestDug);
    engine.setChestOpen(this.chestOpen());
    engine.setKeyboardEnabled(this.keyboard());
    engine.setTalking(this.talking());
    engine.setInsets(this.insets);
    const travel = this.pendingTravel ?? { id: this.location() ?? 'home', instant: true };
    engine.travelTo(travel.id ?? 'home', true);
    this.pendingTravel = null;
    engine.start();

    const onResize = () => engine.resize();
    const observer = new ResizeObserver(onResize);
    observer.observe(host);
    // Moving to a screen with another pixel ratio changes the scale without resizing the host.
    window.addEventListener('resize', onResize);
    const onVisibility = () => (document.hidden ? engine.stop() : engine.start());
    document.addEventListener('visibilitychange', onVisibility);

    void this.sprites.loadOverrides();

    destroyRef.onDestroy(() => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      engine.destroy();
      if (this.engine === engine) this.engine = null;
    });
  }

  setInsets(insets: ViewInsets): void {
    this.insets = insets;
    this.engine?.setInsets(insets);
  }

  sendLetter(): void {
    this.engine?.sendLetter();
    this.audio.play('send');
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion.set(reduced);
    localStore.set(MOTION_KEY, reduced ? 'on' : 'off');
  }

  setToggleReel(on: boolean): void {
    this.toggleReel.set(on);
    localStore.set(TOGGLE_REEL_KEY, on ? 'on' : 'off');
  }

  goTo(id: LocationId): void {
    // The bridge is played in the world: walk there and take the rod (the notebook is its page).
    if (id === 'fishing') {
      this.fish();
      return;
    }
    if (id === this.location()) {
      // Already on that page (the router would ignore the same URL): walk back there — to the fire to
      // talk, or into the cabin if the hero walked out while its window stayed open.
      this.travel(id, false);
      if (id === 'home') this.openTalk();
      return;
    }
    void this.router.navigateByUrl('/' + LOCATIONS[id].route);
  }

  /** Walks to the bridge and takes the rod, closing any open page first. */
  fish(): void {
    this.endTalk();
    if (this.location() === 'home') {
      this.engine?.fish();
      return;
    }
    void this.router.navigateByUrl('/', { state: STAY }).then((ok) => {
      if (ok) this.engine?.fish();
    });
  }

  /** Puts the rod away. */
  stopFishing(): void {
    this.engine?.stopFishing();
  }

  /** Opens the fishing notebook (the bridge's page), leaving the hero on the bridge (see `backToRod`). */
  openNotebook(): void {
    this.audio.play('click');
    this.backToRod = !!this.fishing();
    void this.router.navigateByUrl('/' + LOCATIONS.fishing.route, { state: STAY });
  }

  /** Talks to the villager next to the hero (E, or the prompt button). */
  useThing(): void {
    const thing = this.nearbyThing();
    if (thing) this.engine?.useThing(thing);
  }

  /** A villager says a line: `line` -1 is a random one (muttering), otherwise their next one in order. */
  private say(id: VillagerId, line: number): void {
    const lines = this.i18n.dict().villagers[id].lines;
    let index = line;
    if (line < 0) index = Math.floor(Math.random() * lines.length);
    else {
      index = this.nextLine[id] % lines.length;
      this.nextLine[id] = index + 1;
    }
    this.audio.play(`voice-${id}`);
    this.speech.set({ id, text: this.i18n.format(lines[index]) });
    clearTimeout(this.speechTimer);
    this.speechTimer = setTimeout(() => this.speech.set(null), SPEECH_TIME);
  }

  /** Talk to Matheus wherever he is (his speech balloon). The hero stays where they are. */
  talk(): void {
    this.audio.play('click');
    this.backToRod = false;
    if (this.location() === 'home') {
      this.openTalk();
      return;
    }
    void this.router.navigateByUrl('/', { state: STAY }).then((ok) => {
      if (ok) this.openTalk();
    });
  }

  /** Closes the conversation; Matheus goes back to waiting with his balloon. */
  endTalk(): void {
    if (!this.talking()) return;
    this.talking.set(false);
    this.talked = true;
    sessionStore.set(TALKED_KEY, '1');
  }

  /** Closes the open page window, leaving the hero where they stand. */
  closeWindow(): void {
    void this.router.navigateByUrl('/', { state: STAY });
  }

  private openTalk(): void {
    if (this.talking()) return;
    this.talkMode.set(this.talked ? 'again' : 'intro');
    this.talking.set(true);
  }

  private markExplored(): void {
    if (this.explored()) return;
    this.explored.set(true);
    sessionStore.set(EXPLORED_KEY, '1');
  }

  private travel(id: LocationId | null, instant: boolean): void {
    if (!this.engine) {
      this.pendingTravel = { id, instant };
      return;
    }
    this.engine.travelTo(id, instant);
  }

  private visit(id: LocationId): void {
    const visited = this.visited();
    if (visited.has(id)) return;
    const next = new Set(visited).add(id);
    this.visited.set(next);
    if (MAIN_LOCATIONS.every((l) => next.has(l))) this.achievements.unlock('explorer');
  }

  private routeLocation(snapshot: ActivatedRouteSnapshot): LocationId | null {
    let node: ActivatedRouteSnapshot | null = snapshot;
    let found: LocationId | null = null;
    while (node) {
      const id = node.data['location'] as LocationId | undefined;
      if (id) found = id;
      node = node.firstChild;
    }
    return found;
  }

  private initialMotion(): boolean {
    const stored = localStore.get(MOTION_KEY);
    if (stored === 'on' || stored === 'off') return stored === 'on';
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
