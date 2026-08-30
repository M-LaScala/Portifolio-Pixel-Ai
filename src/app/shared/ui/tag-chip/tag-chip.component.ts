import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Small pixel-bordered chip used for tech stack tags. */
@Component({
  selector: 'app-tag-chip',
  standalone: true,
  templateUrl: './tag-chip.component.html',
  styleUrl: './tag-chip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TagChipComponent {
  readonly label = input.required<string>();
}
