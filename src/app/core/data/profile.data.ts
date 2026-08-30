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

// Placeholder content — replace with your real information.
export const PROFILE: ProfileData = {
  name: 'Alex Silva',
  role: { pt: 'Desenvolvedor(a) Full-Stack', en: 'Full-Stack Developer' },
  tagline: {
    pt: 'Construindo mundos pixelados na web, um componente de cada vez.',
    en: 'Building pixelated worlds on the web, one component at a time.'
  },
  summary: {
    pt:
      'Desenvolvedor(a) full-stack com foco em aplicações web modernas, acessíveis e performáticas. ' +
      'Curioso(a) por natureza, gosto de explorar a fronteira entre engenharia de software e design ' +
      'interativo — este portfólio pixelado é um reflexo disso.',
    en:
      'Full-stack developer focused on modern, accessible and performant web applications. ' +
      "Naturally curious, I love exploring the border between software engineering and interactive " +
      'design — this pixelated portfolio is a reflection of that.'
  },
  location: { pt: 'Brasil', en: 'Brazil' },
  email: 'alex.silva@example.com',
  skills: ['Angular', 'TypeScript', 'Node.js', 'RxJS', 'CSS', 'SQL', 'Git', 'Docker'],
  socials: {
    github: 'https://github.com/your-username',
    linkedin: 'https://linkedin.com/in/your-username',
    email: 'mailto:alex.silva@example.com'
  },
  resume: { pt: 'resume/curriculo-pt.pdf', en: 'resume/resume-en.pdf' },
  education: [
    {
      title: { pt: 'Bacharelado em Ciência da Computação', en: 'B.Sc. in Computer Science' },
      place: { pt: 'Universidade Federal', en: 'Federal University' },
      period: '2016 – 2020'
    }
  ],
  experience: [
    {
      title: { pt: 'Desenvolvedor(a) Full-Stack', en: 'Full-Stack Developer' },
      place: { pt: 'Empresa Atual', en: 'Current Company' },
      period: '2022 – atual'
    }
  ],
  interests: [
    { pt: 'Pixel art & game design', en: 'Pixel art & game design' },
    { pt: 'Acessibilidade web', en: 'Web accessibility' },
    { pt: 'Open source', en: 'Open source' }
  ],
  focusAreas: ['Frontend Architecture', 'Design Systems', 'API Design', 'Performance']
};
