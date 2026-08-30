/**
 * Shape shared by every language dictionary. Keeping this as a single source of
 * truth means TypeScript will flag missing keys in any translation file.
 */
export interface TranslationDictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    home: string;
    about: string;
    journey: string;
    projects: string;
    contact: string;
    menu: string;
    close: string;
  };
  hero: {
    greeting: string;
    name: string;
    pixelBadge: string;
    viewProjects: string;
    contactMe: string;
    resume: string;
    scrollHint: string;
  };
  about: {
    kicker: string;
    title: string;
    lead: string;
    educationTitle: string;
    experienceTitle: string;
    interestsTitle: string;
    focusTitle: string;
  };
  journey: {
    kicker: string;
    title: string;
    lead: string;
    work: string;
    education: string;
  };
  projects: {
    kicker: string;
    title: string;
    lead: string;
    code: string;
    live: string;
    featured: string;
  };
  contact: {
    kicker: string;
    title: string;
    lead: string;
    directTitle: string;
    formName: string;
    formNamePlaceholder: string;
    formMessage: string;
    formMessagePlaceholder: string;
    formSend: string;
  };
  footer: {
    rights: string;
    builtWith: string;
    backToTop: string;
  };
  atmosphere: {
    trigger: string;
    title: string;
    subtitle: string;
    timeLabel: string;
    seasonLabel: string;
    weatherLabel: string;
    day: string;
    night: string;
    spring: string;
    summer: string;
    autumn: string;
    winter: string;
    clear: string;
    sun: string;
    rain: string;
    snow: string;
    leaves: string;
    autoMode: string;
    autoHint: string;
    randomize: string;
    currentlyLabel: string;
    close: string;
  };
  common: {
    github: string;
    linkedin: string;
    email: string;
    language: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backHome: string;
  };
}
