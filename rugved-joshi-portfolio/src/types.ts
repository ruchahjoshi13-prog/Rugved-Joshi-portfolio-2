export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  category: 'Full-Stack' | 'AI & Data' | 'UI/UX & Mobile' | 'Cloud Systems';
  tags: string[];
  imageUrl: string;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  metrics?: string;
}

export interface WorkExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  duration: string;
  description: string;
  bullets: string[];
  skills: string[];
  isCurrent?: boolean;
}

export interface Skill {
  name: string;
  level: number; // 0-100 percentage
  category: 'Frontend' | 'Backend' | 'Cloud & Ops' | 'AI & Tools';
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  text: string;
  avatarUrl: string;
}
