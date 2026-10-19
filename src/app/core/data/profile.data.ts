import { LocalizedText } from '../i18n/i18n.types';

export interface ProfileData {
  name: string;
  role: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  location: LocalizedText;
  email: string;
  skills: string[];
  socials: {
    github: string;
    linkedin: string;
    email: string;
  };
  /** Paths inside /public — drop your real PDFs there and update these. */
  resume: LocalizedText;
  education: { title: LocalizedText; place: LocalizedText; period: string }[];
  experience: { title: LocalizedText; place: LocalizedText; period: string }[];
  interests: LocalizedText[];
  focusAreas: string[];
}

export const PROFILE: ProfileData = {
  name: 'Matheus La Scala',
  role: { pt: 'Desenvolvedor Back-end', en: 'Back-end Developer' },
  tagline: {
    pt: 'Construindo APIs, integrações e sistemas corporativos robustos com C#/.NET e Oracle PL/SQL.',
    en: 'Building robust APIs, integrations and enterprise systems with C#/.NET and Oracle PL/SQL.'
  },
  summary: {
    pt:
      'Desenvolvedor de Software desde dezembro de 2020, especializado em C#/.NET, APIs REST e Oracle PL/SQL, ' +
      'com foco em desenvolvimento backend e integrações entre sistemas e bancos de dados. ' +
      'Experiência prática em projetos complexos de automação comercial, operações logísticas (WMS AG/AD) ' +
      'e sistemas corporativos de grande porte.',
    en:
      'Software Developer since December 2020, specialized in C#/.NET, REST APIs and Oracle PL/SQL, ' +
      'focused on backend development and integrations between systems and databases. ' +
      'Hands-on experience in complex projects involving retail automation, logistics operations (WMS AG/AD) ' +
      'and large-scale enterprise systems.'
  },
  location: { pt: 'Santos, São Paulo, Brasil', en: 'Santos, São Paulo, Brazil' },
  email: 'matheus.lascala02@gmail.com',
  skills: ['C#', '.NET', 'ASP.NET Core', 'REST APIs', 'Oracle PL/SQL', 'Angular', 'Docker', 'Git'],
  socials: {
    github: 'https://github.com/M-LaScala',
    linkedin: 'https://linkedin.com/in/matheuslascala/',
    email: 'mailto:matheus.lascala02@gmail.com'
  },
  resume: {
    pt: 'resume/CV%20-%20Matheus%20La%20Scala%20-%20PT.pdf',
    en: 'resume/CV%20-%20Matheus%20La%20Scala%20-%20EN.pdf'
  },
  education: [
    {
      title: {
        pt: 'Pós-graduação em Arquitetura de Sistemas .NET com Azure',
        en: 'Postgraduate in .NET Systems Architecture with Azure'
      },
      place: { pt: 'FIAP', en: 'FIAP' },
      period: '2024 – 2025'
    },
    {
      title: { pt: 'Bacharelado em Sistemas de Informação', en: 'B.Sc. in Information Systems' },
      place: { pt: 'Universidade Católica de Santos', en: 'Universidade Católica de Santos' },
      period: '2020 – 2023'
    },
    {
      title: { pt: 'Curso Internacional Intensivo de Inglês', en: 'Intensive International English Course' },
      place: { pt: 'EC Malta', en: 'EC Malta' },
      period: '2025'
    }
  ],
  experience: [
    {
      title: { pt: 'Desenvolvedor .NET', en: '.NET Developer' },
      place: { pt: 'FCamara', en: 'FCamara' },
      period: '2026 – atual'
    },
    {
      title: { pt: 'Desenvolvedor de Software I', en: 'Software Developer I' },
      place: { pt: 'Techno Software Ltda', en: 'Techno Software Ltda' },
      period: '2022 – 2026'
    },
    {
      title: { pt: 'Estagiário de sistemas', en: 'Systems Intern' },
      place: { pt: 'Brasil Terminal Portuário', en: 'Brasil Terminal Portuário' },
      period: '2020 – 2022'
    }
  ],
  interests: [
    { pt: 'Arquitetura de software', en: 'Software architecture' },
    { pt: 'Integrações e mensageria', en: 'Integrations & messaging' },
    { pt: 'Banco de dados Oracle', en: 'Oracle databases' }
  ],
  focusAreas: ['C# / .NET', 'REST APIs', 'Oracle PL/SQL', 'Clean Architecture']
};
