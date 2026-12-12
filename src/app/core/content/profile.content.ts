import { Localized } from '../i18n/lang';

/**
 * Everything the portfolio says about Matheus lives in this file.
 * Source: "Currículo - Matheus La Scala - PT.pdf" (most recent version), translated to English.
 * Dates use `YYYY-MM`; `end: null` means "current".
 */

export type WorkMode = 'remote' | 'hybrid' | 'onsite';
export type SkillCategory = 'backend' | 'frontend' | 'databases' | 'devops' | 'architecture' | 'methods';

export interface Highlight {
  value: string;
  label: Localized;
}

export interface Quest {
  id: string;
  company: string;
  role: Localized;
  start: string;
  end: string | null;
  mode: WorkMode;
  objectives: Localized[];
  highlights: Highlight[];
  stack: string[];
}

export interface Training {
  id: string;
  school: string;
  title: Localized;
  start: string;
  end: string;
  icon: 'cap' | 'scroll' | 'globe';
}

export interface Project {
  id: string;
  name: string;
  status: 'active' | 'done';
  summary: Localized;
  stack: string[];
  /** Source code and live demo, when public. */
  repo?: string;
  demo?: string;
}

export interface Certification {
  title: string;
  issuer: string;
  date: string;
}

export const PROFILE = {
  name: 'Matheus La Scala',
  firstName: 'Matheus',
  role: { pt: 'Desenvolvedor Back-end', en: 'Back-end Developer' } satisfies Localized,
  headline: {
    pt: 'C# / .NET · APIs REST · Oracle PL/SQL',
    en: 'C# / .NET · REST APIs · Oracle PL/SQL'
  } satisfies Localized,
  location: { pt: 'Santos, São Paulo — Brasil', en: 'Santos, São Paulo — Brazil' } satisfies Localized,
  /** First day as a developer: drives the "level" and "years of XP" counters. */
  careerStart: '2020-12',
  email: 'matheus.lascala02@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/matheuslascala/',
    github: 'https://github.com/M-LaScala'
  },
  summary: {
    pt: 'Atuo como desenvolvedor de software desde dezembro de 2020, com especialização em C#/.NET, APIs REST e Oracle PL/SQL, trabalhando principalmente com desenvolvimento back-end e integrações entre sistemas e bancos de dados. Tenho experiência prática em projetos complexos que envolvem automações comerciais, operações logísticas (WMS AG/AD) e sistemas corporativos de grande porte.',
    en: 'I have been working as a software developer since December 2020, specializing in C#/.NET, REST APIs and Oracle PL/SQL, focusing on back-end development and integrations between systems and databases. I have hands-on experience in complex projects involving commercial automation, logistics operations (WMS AG/AD) and large-scale corporate systems.'
  } satisfies Localized,
  specialties: [
    { pt: 'Desenvolvimento back-end com C# e .NET', en: 'Back-end development with C# and .NET' },
    { pt: 'APIs REST e integrações entre sistemas', en: 'REST APIs and system integrations' },
    { pt: 'Oracle PL/SQL: performance e modelagem', en: 'Oracle PL/SQL: performance and modelling' },
    { pt: 'Automação comercial e logística (WMS)', en: 'Commercial and logistics automation (WMS)' }
  ] satisfies Localized[],
  languages: [
    // `cefr` is the level on the European scale (A1–C2); a language without it is native.
    { name: { pt: 'Português', en: 'Portuguese' }, cefr: null, proof: null },
    { name: { pt: 'Inglês', en: 'English' }, cefr: 'B2', proof: 'Cambridge Linguaskill' },
    { name: { pt: 'Espanhol', en: 'Spanish' }, cefr: 'A2', proof: null }
  ],
  cv: {
    pt: { file: 'cv/matheus-la-scala-cv-pt.pdf', downloadName: 'Curriculo - Matheus La Scala - PT.pdf', sizeKb: 87 },
    en: { file: 'cv/matheus-la-scala-cv-en.pdf', downloadName: 'Resume - Matheus La Scala - EN.pdf', sizeKb: 84 }
  }
} as const;

export const QUESTS: Quest[] = [
  {
    id: 'fcamara',
    company: 'FCamara',
    role: { pt: 'Desenvolvedor .NET', en: '.NET Developer' },
    start: '2026-08',
    end: null,
    mode: 'remote',
    objectives: [],
    highlights: [],
    stack: ['C#', '.NET']
  },
  {
    id: 'techno',
    company: 'Techno Software Ltda',
    role: { pt: 'Desenvolvedor de Software I', en: 'Software Developer I' },
    start: '2022-09',
    end: '2026-07',
    mode: 'remote',
    highlights: [
      { value: '-80%', label: { pt: 'tempo de integração TEF', en: 'TEF integration time' } },
      { value: '80+', label: { pt: 'entregas PL/SQL no WMS', en: 'PL/SQL deliveries for the WMS' } },
      { value: '30+', label: { pt: 'clientes em go-live', en: 'client go-lives' } }
    ],
    objectives: [
      {
        pt: 'Único desenvolvedor C#/.NET na criação de um novo sistema de comunicação para automações comerciais (AC) em Pontos de Venda (PDVs), integrado ao software de TEF Scope, do Itaú. A solução reduziu em 80% o tempo de integração TEF dos clientes, acelerando a implantação.',
        en: "Sole C#/.NET developer behind a new communication system for commercial automation (AC) at Points of Sale (POS), integrated with Itaú's Scope TEF (electronic funds transfer) software. The solution cut clients' TEF integration time by 80%, speeding up deployments."
      },
      {
        pt: 'Mais de 80 desenvolvimentos back-end e front-end em Oracle PL/SQL para o produto WMS (Sistema de Gerenciamento de Armazém), ampliando automação, rastreabilidade e eficiência das operações logísticas de cada cliente.',
        en: "80+ back-end and front-end developments in Oracle PL/SQL for the WMS (Warehouse Management System) product, expanding automation, traceability and efficiency of each client's logistics operations."
      },
      {
        pt: 'Participação ativa em go-lives e implantações do WMS em mais de 30 clientes, garantindo transição operacional segura, suporte em tempo real e estabilização pós-implantação.',
        en: 'Active role in WMS go-lives and deployments for 30+ clients, ensuring a safe operational transition, real-time support and post-deployment stabilization.'
      },
      {
        pt: 'Evolução dos módulos do WMS para armazéns gerais (AG) e aduaneiros (AD): novas telas em Oracle Forms, relatórios em Oracle Reports e rotinas em PL/SQL, atendendo demandas da Senior Sistemas.',
        en: "Evolved WMS modules for general (AG) and bonded (AD) warehouses: new Oracle Forms screens, Oracle Reports reports and PL/SQL routines, serving Senior Sistemas' requirements."
      },
      {
        pt: 'Desenvolvimento e manutenção de procedures, functions, triggers e packages em PL/SQL, com otimização de consultas SQL e análise de performance via Explain Plan.',
        en: 'Built and maintained PL/SQL procedures, functions, triggers and packages, optimizing SQL queries and analyzing performance with Explain Plan.'
      },
      {
        pt: 'Migração e manutenção de dados conforme cada cliente, estruturando tabelas complexas com índices, views e cursors e garantindo a integridade dos dados.',
        en: "Migrated and maintained data for each client, structuring complex tables with indexes, views and cursors while ensuring data integrity."
      }
    ],
    stack: ['C#', '.NET', 'Oracle PL/SQL', 'Oracle Forms', 'Oracle Reports', 'TEF Scope', 'WMS']
  },
  {
    id: 'btp',
    company: 'Brasil Terminal Portuário',
    role: { pt: 'Estagiário de Sistemas', en: 'Systems Intern' },
    start: '2020-12',
    end: '2022-08',
    mode: 'hybrid',
    highlights: [],
    objectives: [
      {
        pt: 'Novas aplicações e integrações (APIs REST) em C# .NET (Core e Full Framework) e Windows Forms, aumentando a produtividade e automatizando processos manuais.',
        en: 'Built new applications and integrations (REST APIs) in C# .NET (Core and Full Framework) and Windows Forms, boosting productivity and automating manual processes.'
      },
      {
        pt: 'Implementação e otimização de rotinas no Oracle — consultas, procedures e triggers — melhorando o tempo de resposta, reduzindo falhas e aprimorando a auditoria do sistema.',
        en: 'Implemented and optimized Oracle routines — queries, procedures and triggers — improving response times, reducing failures and strengthening system auditing.'
      },
      {
        pt: 'Monitoramento de mensagerias e aplicações com Kibana, ElasticSearch e RabbitMQ, reduzindo o tempo de identificação e resolução de incidentes.',
        en: 'Monitored messaging and applications with Kibana, ElasticSearch and RabbitMQ, reducing incident detection and resolution time.'
      },
      {
        pt: 'Suporte a clientes internos e externos por e-mail e sistema de chamados, com análise de problemas e propostas de melhoria alinhadas ao negócio.',
        en: 'Supported internal and external clients via e-mail and ticketing, analyzing problems and proposing business-aligned improvements.'
      },
      {
        pt: 'Versionamento e organização do ciclo de desenvolvimento com Git, SVN e Azure DevOps.',
        en: 'Version control and development lifecycle organization with Git, SVN and Azure DevOps.'
      }
    ],
    stack: ['C#', '.NET Core', '.NET Framework', 'Windows Forms', 'REST', 'Oracle', 'RabbitMQ', 'Kibana', 'ElasticSearch', 'Azure DevOps']
  }
];

export const TRAINING: Training[] = [
  {
    id: 'ec-malta',
    school: 'EC Malta',
    title: { pt: 'Curso Internacional Intensivo de Inglês', en: 'Intensive International English Course' },
    start: '2025-10',
    end: '2025-10',
    icon: 'globe'
  },
  {
    id: 'fiap',
    school: 'FIAP',
    title: { pt: 'Pós-graduação em Arquitetura de Sistemas .NET com Azure', en: 'Postgraduate in .NET Systems Architecture with Azure' },
    start: '2024-03',
    end: '2025-02',
    icon: 'scroll'
  },
  {
    id: 'unisantos',
    school: 'Universidade Católica de Santos',
    title: { pt: 'Bacharelado em Sistemas de Informação', en: "Bachelor's in Information Systems" },
    start: '2020-01',
    end: '2023-12',
    icon: 'cap'
  }
];

export const CERTIFICATIONS: Certification[] = [
  { title: 'Cambridge Linguaskill — B2', issuer: 'Cambridge', date: '2026-07' },
  { title: 'Foundational C# with Microsoft', issuer: 'freeCodeCamp', date: '2023-09' },
  { title: 'Scrum Foundation Professional Certificate (SFPC™)', issuer: 'CertiProf', date: '2022-08' }
];

/**
 * Side projects, pinned on the quest board. Newest first.
 * TODO(Matheus): textos provisórios — trocar pelo resumo, stack e links finais de cada projeto.
 */
export const PROJECTS: Project[] = [
  {
    id: 'pixel-portfolio',
    name: 'Portfólio Pixel',
    status: 'active',
    summary: {
      pt: 'Este site: um mundo em pixel art que muda de estação, hora e clima a cada visita, onde o currículo vira uma jornada para explorar.',
      en: 'This site: a pixel-art world that changes season, time and weather on every visit, where the résumé becomes a journey to explore.'
    },
    stack: ['Angular', 'TypeScript', 'Canvas 2D', 'Pixel art'],
    repo: 'https://github.com/M-LaScala/Portifolio-Pixel-Ai'
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    status: 'done',
    summary: {
      pt: 'Aplicativo de pomodoro para organizar ciclos de foco e pausa. (Descrição provisória — detalhes em breve.)',
      en: 'A pomodoro app to organize focus and break cycles. (Placeholder description — details soon.)'
    },
    stack: []
  }
];

export type SkillName = string | Localized;

/** The "equipped" build shown first in the inventory. */
export const EQUIPPED: SkillName[] = ['C#', '.NET', { pt: 'APIs REST', en: 'REST APIs' }, 'Oracle PL/SQL'];

export const SKILLS: Record<SkillCategory, SkillName[]> = {
  backend: [
    'C#', '.NET', '.NET Core', 'ASP.NET', 'ASP.NET Core', { pt: 'APIs REST', en: 'REST APIs' },
    'Oracle PL/SQL', 'Oracle Reports', 'Oracle Forms', 'ZPL', 'ZPL Designer', 'Swagger', 'LINQ'
  ],
  frontend: ['Angular', 'TypeScript', 'JavaScript', 'HTML', 'CSS', '.NET MAUI', 'Windows Forms'],
  databases: ['Oracle', 'MySQL', 'PostgreSQL', 'SQL', 'Data Warehouse', 'JSON', 'XML'],
  devops: [
    'Git', 'GitHub', 'GitHub Actions', 'SVN', 'Azure DevOps', 'Bitbucket', 'Docker', 'Docker Compose',
    'Kubernetes', 'CI/CD', 'Prometheus', 'Grafana', 'Zabbix'
  ],
  architecture: [
    'RabbitMQ', 'ElasticSearch', 'Kibana', 'Clean Code', { pt: 'Microsserviços', en: 'Microservices' }, 'TDD', 'BDD',
    'SOLID', 'MVC', { pt: 'POO', en: 'OOP' }, 'DDD', 'Clean Architecture'
  ],
  methods: ['Scrum', 'Kanban', 'Jira', 'Visual Studio', 'Sourcetree', 'Postman', 'SQL*Plus', 'PL/SQL Developer']
};

export const SKILL_CATEGORY_ICON: Record<SkillCategory, string> = {
  backend: 'icon.gear',
  frontend: 'icon.monitor',
  databases: 'icon.database',
  devops: 'icon.rocket',
  architecture: 'icon.blueprint',
  methods: 'icon.compass'
};

export const HEADLINE_STATS = {
  goLives: '30+',
  deliveries: '80+',
  tef: '-80%'
};

/** Whole years between `careerStart` and `now`. */
export function yearsOfExperience(now = new Date()): number {
  return Math.floor(monthsBetween(PROFILE.careerStart, now) / 12);
}

/** Fraction (0..1) of the way to the next "level" — the next career anniversary. */
export function levelProgress(now = new Date()): number {
  const [year, month] = PROFILE.careerStart.split('-').map(Number);
  const last = new Date(year + yearsOfExperience(now), month - 1, 1);
  const next = new Date(last.getFullYear() + 1, month - 1, 1);
  return Math.min(1, Math.max(0, (now.getTime() - last.getTime()) / (next.getTime() - last.getTime())));
}

export function monthsBetween(startYearMonth: string, end: Date | string): number {
  const [sy, sm] = startYearMonth.split('-').map(Number);
  let ey: number;
  let em: number;
  if (typeof end === 'string') {
    [ey, em] = end.split('-').map(Number);
  } else {
    ey = end.getFullYear();
    em = end.getMonth() + 1;
  }
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}
