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

// Placeholder content — replace with your real projects.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'pixel-portfolio',
    title: 'Pixel Portfolio',
    description: {
      pt: 'Este portfólio: um site Angular com identidade em pixel art e atmosfera dinâmica de clima e estação.',
      en: 'This very portfolio: an Angular site with a pixel-art identity and a dynamic weather/season atmosphere.'
    },
    tags: ['Angular', 'TypeScript', 'CSS'],
    githubUrl: 'https://github.com/your-username/pixel-portfolio',
    featured: true
  },
  {
    id: 'task-quest',
    title: 'TaskQuest',
    description: {
      pt: 'Aplicativo de produtividade gamificado, onde tarefas concluídas rendem experiência e recompensas.',
      en: 'Gamified productivity app where completed tasks grant experience points and rewards.'
    },
    tags: ['Angular', 'Node.js', 'MongoDB'],
    githubUrl: 'https://github.com/your-username/task-quest',
    liveUrl: 'https://task-quest.example.com'
  },
  {
    id: 'weather-hud',
    title: 'Weather HUD',
    description: {
      pt: 'Dashboard de clima em tempo real com uma interface inspirada em HUDs de jogos retrô.',
      en: 'Real-time weather dashboard with an interface inspired by retro game HUDs.'
    },
    tags: ['TypeScript', 'REST API', 'Chart.js'],
    githubUrl: 'https://github.com/your-username/weather-hud'
  },
  {
    id: 'devlog-cms',
    title: 'Devlog CMS',
    description: {
      pt: 'Micro-CMS para blogs pessoais de desenvolvedores, com foco em performance e simplicidade.',
      en: 'Micro-CMS for developer personal blogs, focused on performance and simplicity.'
    },
    tags: ['Node.js', 'Express', 'SQLite'],
    githubUrl: 'https://github.com/your-username/devlog-cms',
    liveUrl: 'https://devlog-cms.example.com'
  }
];
