export type Language = 'es' | 'en';

export interface ExperienceItem {
  id: number;
  title: string;
  company: string;
  period: string;
  description: string;
  bullets?: string[];
  tags: string[];
  location?: string;
  roleType?: string;
  isCurrent?: boolean;
}

export interface LanguageSkill {
  name: string;
  level: string;
  native?: boolean;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  certificate?: string;
  badge?: string;
  skills?: string[];
}
