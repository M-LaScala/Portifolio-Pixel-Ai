import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Eyebrow + title + optional lead paragraph used to open every major section. */
@Component({
  selector: 'app-section-heading',
  standalone: true,
  templateUrl: './section-heading.component.html',
  styleUrl: './section-heading.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SectionHeadingComponent {
  readonly kicker = input<string>('');
  readonly heading = input.required<string>();
  readonly lead = input<string>('');
  readonly align = input<'left' | 'center'>('left');
}
