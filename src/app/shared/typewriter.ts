import { DestroyRef, Signal, computed, effect, inject, signal, untracked } from '@angular/core';

/**
 * Reveals `text` one character at a time, RPG dialogue style.
 * Returns the visible slice, whether it finished, and a `complete()` to skip ahead.
 */
export function typewriter(text: Signal<string>, options: { cps?: number; instant?: Signal<boolean>; onTick?: () => void } = {}) {
  const shown = signal(0);
  const cps = options.cps ?? 38;
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = undefined;
  };

  effect(() => {
    const full = text();
    const instant = options.instant?.() ?? false;
    untracked(() => {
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
    });
  });
  inject(DestroyRef).onDestroy(stop);

  return {
    visible: computed(() => text().slice(0, shown())),
    done: computed(() => shown() >= text().length),
    complete: () => {
      stop();
      shown.set(text().length);
    }
  };
}
