import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  input,
  output,
  viewChild
} from '@angular/core';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { PixelIcon } from './pixel-icon';

let nextId = 0;

/** Accessible modal window (focus trap, Esc to close, focus restored on close). */
@Component({
  selector: 'app-pixel-modal',
  imports: [PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="modal__backdrop" (click)="closed.emit()"></div>
    <section
      #dialog
      class="modal px-panel"
      [class.modal--fixed]="fixed()"
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="titleId"
      data-world-keys="off"
      (keydown)="onKey($event)"
    >
      <header class="modal__head">
        <app-icon [name]="icon()" [scale]="2" />
        <h2 class="modal__title" [id]="titleId">{{ title() }}</h2>
        <button type="button" class="px-btn px-btn--icon px-btn--close px-btn--sm" (click)="closed.emit()" [attr.aria-label]="'common.close' | t">
          <app-icon name="close" [scale]="2" />
        </button>
      </header>
      <div class="modal__body">
        <ng-content />
      </div>
    </section>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: grid;
      place-items: center;
      padding: 12px;
    }
    .modal__backdrop {
      position: absolute;
      inset: 0;
      background: rgba(10, 8, 18, 0.62);
      animation: fade 0.2s steps(3);
    }
    .modal {
      position: relative;
      width: min(560px, 100%);
      max-height: min(86vh, 760px);
      display: flex;
      flex-direction: column;
      animation: px-pop-in 0.22s steps(4);
    }
    .modal__head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px 10px 14px;
      background: var(--parchment-2);
      box-shadow:
        inset var(--px) var(--px) 0 0 var(--ink-soft),
        inset calc(var(--px) * -1) 0 0 0 var(--ink-soft),
        inset 0 calc(var(--px) * -1) 0 0 var(--parchment-3);
    }
    .modal__title {
      flex: 1;
      font-family: var(--font-display);
      font-size: var(--fs-xs);
      line-height: 1.5;
      text-transform: uppercase;
    }
    .modal__body {
      overflow: auto;
      padding: 14px 16px 18px;
      overscroll-behavior: contain;
    }
    /* Same size whatever is inside (tabbed panels): the content lays itself out in the body's column
       and scrolls its own part. */
    .modal--fixed {
      height: min(86vh, 640px);
    }
    .modal--fixed .modal__body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding-bottom: 10px;
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
  `
})
export class PixelModal implements OnDestroy {
  readonly title = input.required<string>();
  readonly icon = input('scroll');
  /** Keep one height whatever the content; the content scrolls its own part. */
  readonly fixed = input(false);
  readonly closed = output<void>();

  protected readonly titleId = `modal-title-${++nextId}`;
  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  private readonly previous = document.activeElement as HTMLElement | null;

  constructor() {
    afterNextRender(() => {
      const first = this.focusables()[1] ?? this.focusables()[0];
      first?.focus();
    });
  }

  ngOnDestroy(): void {
    this.previous?.focus?.();
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.closed.emit();
      return;
    }
    if (event.key !== 'Tab') return;
    event.stopPropagation();
    const items = this.focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusables(): HTMLElement[] {
    return Array.from(
      this.dialog().nativeElement.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    );
  }
}
