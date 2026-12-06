import { agregador } from "./agregador";
import { sistemaInterno } from "./sistemaInterno";
import type { EstudoDeCaso } from "./tipos";

export type { EstudoDeCaso } from "./tipos";

/** Estudos de caso por slug; a rota é /estudo-de-caso/<slug>. */
export const ESTUDOS: Record<string, EstudoDeCaso> = {
  [sistemaInterno.slug]: sistemaInterno,
  [agregador.slug]: agregador,
};
