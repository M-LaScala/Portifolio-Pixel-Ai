import { DestroyRef, Signal, computed, effect, inject, signal, untracked } from '@angular/core';

/**
 * Reveals `text` one character at a time, RPG dialogue style.
 * Returns the visible slice, whether it finished, `complete()` to skip ahead and `restart()` to
 * type the current text again from the start (e.g. when the same line is said a second time).
 */
export function typewriter(text: Signal<string>, options: { cps?: number; instant?: Signal<boolean>; onTick?: () => void } = {}) {
  const shown = signal(0);
  const cps = options.cps ?? 38;
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = undefined;
  };

  const type = (full: string, instant: boolean) => {
    stop();
    if (instant) {
      shown.set(full.length);
      return;
    }
    shown.set(0);
    timer = setInterval(() => {
      const next = shown() + 1;
      shown.set(next);
      if (next % 3 === 0) options.onTick?.();
      if (next >= full.length) stop();
    }, 1000 / cps);
  };

  effect(() => {
    const full = text();
    const instant = options.instant?.() ?? false;
    untracked(() => type(full, instant));
  });
  inject(DestroyRef).onDestroy(stop);

  return {
    visible: computed(() => text().slice(0, shown())),
    done: computed(() => shown() >= text().length),
    complete: () => {
      stop();
      shown.set(text().length);
    },
    restart: () => type(text(), options.instant?.() ?? false)
  };
}
