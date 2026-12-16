import type { HeroInput } from './hero';

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

/** What the world does with the keys, the mouse and taps. */
export interface InputActions {
  /** The hero's held keys (walk, run, look up / down). */
  readonly hero: HeroInput;
  /** The hero is inside a place, or stepping into one. */
  inside(): boolean;
  /** Walk him back out of the place he is in. */
  leave(): void;
  jump(): void;
  /** E: go into the place he is standing by. */
  interact(): void;
  konami(): void;
  /** The mouse moved over the world, or left it (null). */
  hover(e: PointerEvent | null): void;
  /** A click or tap that did not drag. */
  tap(e: PointerEvent): void;
  /** The hero holds the fishing rod: E, Space and presses on the screen go to the game. */
  fishing(): boolean;
  /** Press (`down`) or release of the fishing button. */
  fishPress(down: boolean): void;
  /** Esc puts the rod away. */
  stopFishing(): void;
}

/**
 * Keyboard and pointer input for the world: A/D or arrows walk, Shift runs, W/S or arrows look up and
 * down, Space jumps, E interacts; a click or tap that does not drag is a tap. Keys typed in a field or
 * on a page are left to the page.
 */
export class WorldInput {
  /** Off while a dialog or window has the keyboard. */
  enabled = true;
  private konamiKeys: string[] = [];
  private pointerStart: { x: number; y: number; id: number } | null = null;
  /** The pointer holding the fishing button down, if any. */
  private fishPointer: number | null = null;
  private readonly cleanup: (() => void)[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly actions: InputActions
  ) {
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener));
    };
    on(window, 'keydown', (e) => this.onKey(e, true));
    on(window, 'keyup', (e) => this.onKey(e, false));
    on(window, 'blur', () => this.release());
    on(canvas, 'pointermove', (e) => {
      if (e.pointerType === 'mouse') actions.hover(e);
    });
    on(canvas, 'pointerleave', () => actions.hover(null));
    on(canvas, 'pointerdown', (e) => {
      if (actions.fishing()) {
        // Fishing: a press on the screen is the button (hold to reel).
        this.fishPointer = e.pointerId;
        this.pointerStart = null;
        actions.fishPress(true);
        return;
      }
      this.pointerStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    const releaseFish = (e: PointerEvent) => {
      if (this.fishPointer !== e.pointerId) return;
      this.fishPointer = null;
      actions.fishPress(false);
    };
    on(window, 'pointerup', releaseFish);
    on(window, 'pointercancel', releaseFish);
    on(canvas, 'pointerup', (e) => {
      const start = this.pointerStart;
      this.pointerStart = null;
      if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
      actions.tap(e);
    });
  }

  destroy(): void {
    this.cleanup.forEach((fn) => fn());
  }

  /** Lets go of every held key. */
  release(): void {
    Object.assign(this.actions.hero, { left: false, right: false, run: false, up: false, down: false });
    if (this.actions.fishing()) this.actions.fishPress(false);
    this.fishPointer = null;
  }

  private ignoreKeys(e: KeyboardEvent): boolean {
    if (!this.enabled || e.ctrlKey || e.metaKey || e.altKey) return true;
    const target = e.target as HTMLElement | null;
    if (!target || target === document.body || target === this.canvas) return false;
    if (target.closest('input, textarea, select, [contenteditable], [data-world-keys="off"]')) return true;
    return false;
  }

  private onKey(e: KeyboardEvent, down: boolean): void {
    const key = e.key.toLowerCase();
    if (down) {
      this.konamiKeys.push(key);
      if (this.konamiKeys.length > KONAMI.length) this.konamiKeys.shift();
      if (this.konamiKeys.join() === KONAMI.join()) {
        this.konamiKeys = [];
        this.actions.konami();
      }
    }
    if (this.ignoreKeys(e)) return;
    const input = this.actions.hero;
    const target = e.target as HTMLElement | null;
    const onPage = !!target && target !== document.body && target !== this.canvas;
    if (this.actions.fishing() && !onPage) {
      if (key === ' ' || key === 'e') {
        if (!e.repeat) this.actions.fishPress(down);
        e.preventDefault();
        return;
      }
      if (key === 'escape' && down) {
        this.actions.stopFishing();
        return;
      }
    }
    switch (key) {
      case 'arrowleft':
      case 'a':
        if (onPage && key === 'arrowleft') return;
        input.left = down;
        break;
      case 'arrowright':
      case 'd':
        if (onPage && key === 'arrowright') return;
        input.right = down;
        break;
      case 'shift':
        input.run = down;
        return;
      case 'arrowup':
      case 'w':
        // On a page the arrows scroll it; still let go of a look that started in the world.
        if (onPage && key === 'arrowup') {
          if (!down) input.up = false;
          return;
        }
        input.up = down;
        break;
      case 'arrowdown':
      case 's':
        if (onPage && key === 'arrowdown') {
          if (!down) input.down = false;
          return;
        }
        input.down = down;
        break;
      case ' ':
        if (onPage) return;
        if (this.actions.inside()) {
          // Inside a place, Space walks him back out instead of jumping.
          if (down && !e.repeat) this.actions.leave();
          break;
        }
        if (down && !e.repeat) this.actions.jump();
        break;
      case 'e':
        if (down && !e.repeat) this.actions.interact();
        break;
      default:
        return;
    }
    e.preventDefault();
  }
}
