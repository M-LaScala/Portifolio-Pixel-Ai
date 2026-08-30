import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Bordered "inventory panel" wrapper reused for cards, forms and popovers. */
@Component({
  selector: 'app-pixel-panel',
  standalone: true,
  templateUrl: './pixel-panel.component.html',
  styleUrl: './pixel-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PixelPanelComponent {
  readonly padded = input(true);
}
