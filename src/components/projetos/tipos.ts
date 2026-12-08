// src/components/projetos/tipos.ts
import type { ProjectLink } from "@/lib/projetos";

export interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  links: ProjectLink[];
  github: string | null;
  order: number;
  testimonialAuthor: string | null;
  testimonialRole: string | null;
  testimonialText: string | null;
  testimonialPhoto: string | null;
}
