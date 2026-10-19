import { LocalizedText } from '../i18n/i18n.types';

export interface ProjectItem {
  id: string;
  title: string;
  description: LocalizedText;
  tags: string[];
  /** Path inside /public, e.g. "projects/my-project.png". Left empty until real assets arrive. */
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pixel-portfolio',
    title: 'Pixel Portfolio',
    description: {
      pt: 'Este portfólio: um site Angular com identidade em pixel art e atmosfera dinâmica de clima e estação.',
      en: 'This very portfolio: an Angular site with a pixel-art identity and a dynamic weather/season atmosphere.'
    },
    tags: ['Angular', 'TypeScript', 'CSS'],
    githubUrl: 'https://github.com/M-LaScala/Portifolio-Pixel-Ai',
    featured: true
  }
];
