import { Routes } from '@angular/router';
import type { TranslationKey } from './core/i18n/i18n.service';
import type { LocationId } from './game/world/layout';

/**
 * Every page is a place in the world: `data.location` tells the hero where to walk.
 * Titles are translation keys, resolved by I18nTitleStrategy.
 */
const page = (location: LocationId | null, title: TranslationKey) => ({ title, data: { location } });

export const routes: Routes = [
  { path: '', ...page('home', 'pages.home'), loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'about', ...page('about', 'pages.about'), loadComponent: () => import('./pages/about/about').then((m) => m.About) },
  { path: 'career', ...page('career', 'pages.career'), loadComponent: () => import('./pages/career/career').then((m) => m.Career) },
  { path: 'projects', ...page('projects', 'pages.projects'), loadComponent: () => import('./pages/projects/projects').then((m) => m.Projects) },
  { path: 'contact', ...page('contact', 'pages.contact'), loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact) },
  { path: 'cv', ...page('cv', 'pages.cv'), loadComponent: () => import('./pages/cv/cv').then((m) => m.Cv) },
  // The bridge is played in the world and its notebook is a settings tab: an old link lands at the fire.
  { path: 'fishing', redirectTo: '' },
  { path: '**', ...page(null, 'pages.notFound'), loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) }
];
