import { LocalizedText } from '../i18n/i18n.types';

export interface JourneyItem {
  id: string;
  period: string;
  /** YYYY-MM, used to sort items chronologically. */
  start: string;
  kind: 'work' | 'education';
  title: LocalizedText;
  place: LocalizedText;
  description: LocalizedText;
  tags: string[];
}

export const JOURNEY: JourneyItem[] = [
  {
    id: 'internship',
    start: '2020-12',
    period: '2020 – 2022',
    kind: 'work',
    title: { pt: 'Estagiário de sistemas', en: 'Systems Intern' },
    place: { pt: 'Brasil Terminal Portuário', en: 'Brasil Terminal Portuário' },
    description: {
      pt: 'Desenvolvimento de aplicações e APIs REST em C# .NET, rotinas Oracle e monitoramento de mensageria com Kibana, ElasticSearch e RabbitMQ.',
      en: 'Built C# .NET applications and REST APIs, Oracle routines, and monitored messaging with Kibana, ElasticSearch and RabbitMQ.'
    },
    tags: ['C#', '.NET', 'Oracle', 'RabbitMQ']
  },
  {
    id: 'degree',
    start: '2020-01',
    period: '2020 – 2023',
    kind: 'education',
    title: { pt: 'Bacharelado em Sistemas de Informação', en: 'B.Sc. in Information Systems' },
    place: { pt: 'Universidade Católica de Santos', en: 'Universidade Católica de Santos' },
    description: {
      pt: 'Formação em fundamentos de sistemas de informação, algoritmos e engenharia de software.',
      en: 'Foundations in information systems, algorithms and software engineering.'
    },
    tags: ['Sistemas de Informação', 'SQL', 'C#']
  },
  {
    id: 'techno-software',
    start: '2022-09',
    period: '2022 – 2026',
    kind: 'work',
    title: { pt: 'Desenvolvedor de Software I', en: 'Software Developer I' },
    place: { pt: 'Techno Software Ltda', en: 'Techno Software Ltda' },
    description: {
      pt: 'Único desenvolvedor C# .NET em um sistema de automação comercial integrado ao TEF Scope (Itaú), reduzindo em 80% o tempo de integração. Mais de 80 entregas em Oracle PL/SQL no WMS e participação em go-lives em mais de 30 clientes.',
      en: 'Sole C# .NET developer on a retail automation system integrated with Itaú Scope TEF, cutting integration time by 80%. Delivered 80+ Oracle PL/SQL developments for the WMS and took part in go-lives for 30+ clients.'
    },
    tags: ['C#', '.NET', 'Oracle PL/SQL', 'WMS']
  },
  {
    id: 'postgrad',
    start: '2024-03',
    period: '2024 – 2025',
    kind: 'education',
    title: {
      pt: 'Pós-graduação em Arquitetura de Sistemas .NET com Azure',
      en: 'Postgraduate in .NET Systems Architecture with Azure'
    },
    place: { pt: 'FIAP', en: 'FIAP' },
    description: {
      pt: 'Especialização em arquitetura de sistemas, microsserviços e soluções em nuvem com .NET e Azure.',
      en: 'Specialization in systems architecture, microservices and cloud solutions with .NET and Azure.'
    },
    tags: ['.NET', 'Azure', 'Microsserviços']
  },
  {
    id: 'fcamara',
    start: '2026-01',
    period: '2026 – atual',
    kind: 'work',
    title: { pt: 'Desenvolvedor .NET', en: '.NET Developer' },
    place: { pt: 'FCamara', en: 'FCamara' },
    description: {
      pt: 'Atuação remota como desenvolvedor .NET em projetos de backend e integrações.',
      en: 'Remote .NET developer working on backend and integration projects.'
    },
    tags: ['C#', '.NET', 'REST APIs']
  },
  {
    id: 'scrum-cert',
    start: '2022-08',
    period: 'Ago. 2022',
    kind: 'education',
    title: { pt: 'Scrum Foundation Professional Certificate (SFPC)', en: 'Scrum Foundation Professional Certificate (SFPC)' },
    place: { pt: 'CertiProf International', en: 'CertiProf International' },
    description: { pt: 'Certificação em fundamentos de Scrum.', en: 'Certification in Scrum fundamentals.' },
    tags: ['Scrum']
  },
  {
    id: 'csharp-cert',
    start: '2023-09',
    period: 'Set. 2023',
    kind: 'education',
    title: { pt: 'Foundational C# with Microsoft', en: 'Foundational C# with Microsoft' },
    place: { pt: 'freeCodeCamp', en: 'freeCodeCamp' },
    description: { pt: 'Certificação em fundamentos de C#.', en: 'Certification in C# fundamentals.' },
    tags: ['C#']
  },
  {
    id: 'english-course',
    start: '2025-10',
    period: 'Out. 2025',
    kind: 'education',
    title: { pt: 'Curso Internacional Intensivo de Inglês', en: 'Intensive International English Course' },
    place: { pt: 'EC Malta', en: 'EC Malta' },
    description: { pt: 'Imersão em inglês no exterior.', en: 'English immersion abroad.' },
    tags: ['Inglês']
  },
  {
    id: 'linguaskill',
    start: '2026-07',
    period: 'Jul. 2026',
    kind: 'education',
    title: { pt: 'Cambridge Linguaskill B2', en: 'Cambridge Linguaskill B2' },
    place: { pt: 'Cambridge', en: 'Cambridge' },
    description: { pt: 'Certificação de proficiência em inglês, nível B2.', en: 'English proficiency certification, B2 level.' },
    tags: ['Inglês', 'B2']
  }
];