import { agregador } from "./agregador";
import { clareza } from "./clareza";
import { databola } from "./databola";
import { riemann } from "./riemann";
import { segundoCerebro } from "./segundoCerebro";
import { sistemaInterno } from "./sistemaInterno";
import type { EstudoDeCaso } from "./tipos";

export type { EstudoDeCaso } from "./tipos";

/** Estudos de caso por slug; a rota é /estudo-de-caso/<slug>. */
export const ESTUDOS: Record<string, EstudoDeCaso> = {
  [sistemaInterno.slug]: sistemaInterno,
  [agregador.slug]: agregador,
  [clareza.slug]: clareza,
  [databola.slug]: databola,
  [segundoCerebro.slug]: segundoCerebro,
  [riemann.slug]: riemann,
};
