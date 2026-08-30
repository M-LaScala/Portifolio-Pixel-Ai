import { LocalizedText } from '../i18n/i18n.types';

export interface JourneyItem {
  id: string;
  period: string;
  kind: 'work' | 'education';
  title: LocalizedText;
  place: LocalizedText;
  description: LocalizedText;
  tags: string[];
}

// Placeholder content — replace with your real career/education milestones.
export const JOURNEY: JourneyItem[] = [
  {
    id: 'first-lines',
    period: '2015',
    kind: 'education',
    title: { pt: 'Primeiras linhas de código', en: 'First lines of code' },
    place: { pt: 'Curso técnico', en: 'Technical course' },
    description: {
      pt: 'Comecei a programar por curiosidade, criando pequenos jogos e sites estáticos.',
      en: 'Started programming out of curiosity, building small games and static websites.'
    },
    tags: ['HTML', 'CSS', 'JavaScript']
  },
  {
    id: 'degree',
    period: '2016 – 2020',
    kind: 'education',
    title: { pt: 'Bacharelado em Ciência da Computação', en: 'B.Sc. in Computer Science' },
    place: { pt: 'Universidade Federal', en: 'Federal University' },
    description: {
      pt: 'Aprofundei fundamentos de algoritmos, estrutura de dados e engenharia de software.',
      en: 'Deepened my foundations in algorithms, data structures and software engineering.'
    },
    tags: ['Java', 'C', 'Algoritmos']
  },
  {
    id: 'first-job',
    period: '2020 – 2022',
    kind: 'work',
    title: { pt: 'Desenvolvedor(a) Frontend Jr.', en: 'Junior Frontend Developer' },
    place: { pt: 'Startup XYZ', en: 'XYZ Startup' },
    description: {
      pt: 'Construí interfaces com Angular, colaborando lado a lado com design e produto.',
      en: 'Built interfaces with Angular, working side by side with design and product teams.'
    },
    tags: ['Angular', 'RxJS', 'SCSS']
  },
  {
    id: 'current-job',
    period: '2022 – atual',
    kind: 'work',
    title: { pt: 'Desenvolvedor(a) Full-Stack', en: 'Full-Stack Developer' },
    place: { pt: 'Empresa Atual', en: 'Current Company' },
    description: {
      pt: 'Atuo do frontend ao backend, projetando APIs, componentes e pipelines de entrega.',
      en: 'Working across frontend and backend, designing APIs, components and delivery pipelines.'
    },
    tags: ['Angular', 'Node.js', 'Docker', 'CI/CD']
  }
];
