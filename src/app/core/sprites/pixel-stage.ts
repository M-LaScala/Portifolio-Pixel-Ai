import { NgZone } from '@angular/core';

export interface StageRenderer {
  /** Called with the low-resolution canvas size whenever it changes. */
  resize(width: number, height: number): void;
  draw(ctx: CanvasRenderingContext2D, time: number, dt: number): void;
}

const FRAME_INTERVAL_MS = 1000 / 30;

/**
 * Drives a low-resolution canvas that is scaled up with nearest-neighbour filtering,
 * so every sprite pixel becomes an exact `scale` x `scale` block on screen.
 * The loop runs outside Angular, pauses while off-screen and honours reduced motion.
 */
export class PixelStage {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private readonly visibilityObserver: IntersectionObserver;
  private readonly reducedMotion: boolean;
  private raf = 0;
  private last = 0;
  private visible = true;
  private running = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly scale: number,
    private readonly zone: NgZone,
    private readonly renderer: StageRenderer
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);

    this.visibilityObserver = new IntersectionObserver((entries) => {
      this.visible = entries.some((entry) => entry.isIntersecting);
    });
    this.visibilityObserver.observe(canvas);
  }

  start(): void {
    this.resize();
    if (this.reducedMotion || this.running) return;
    this.running = true;
    this.zone.runOutsideAngular(() => {
      const tick = (now: number) => {
        this.raf = requestAnimationFrame(tick);
        if (!this.visible || now - this.last < FRAME_INTERVAL_MS) return;
        const dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 0;
        this.last = now;
        this.renderer.draw(this.ctx, now / 1000, dt);
      };
      this.raf = requestAnimationFrame(tick);
    });
  }

  /** Paints one frame immediately; only needed with reduced motion, where the loop never runs. */
  redraw(): void {
    if (this.running) return;
    this.renderer.draw(this.ctx, performance.now() / 1000, 0);
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.running = false;
    this.resizeObserver.disconnect();
    this.visibilityObserver.disconnect();
  }

  private resize(): void {
    const width = Math.max(1, Math.ceil(this.canvas.clientWidth / this.scale));
    const height = Math.max(1, Math.ceil(this.canvas.clientHeight / this.scale));
    if (width === this.canvas.width && height === this.canvas.height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx.imageSmoothingEnabled = false;
    this.renderer.resize(width, height);
    this.redraw();
  }
}
