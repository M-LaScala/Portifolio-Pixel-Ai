import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher.component';
import { PixelIconComponent } from '../../shared/ui/pixel-icon/pixel-icon.component';

interface NavLink {
  label: string;
  path: string;
  fragment?: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LanguageSwitcherComponent, PixelIconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  protected readonly menuOpen = signal(false);

  protected readonly links: NavLink[] = [
    { label: 'nav.home', path: '/' },
    { label: 'nav.about', path: '/', fragment: 'about' },
    { label: 'nav.journey', path: '/', fragment: 'journey' },
    { label: 'nav.projects', path: '/', fragment: 'projects' },
    { label: 'nav.contact', path: '/', fragment: 'contact' }
  ];

  toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
