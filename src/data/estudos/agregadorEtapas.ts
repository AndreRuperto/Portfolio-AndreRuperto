// Etapas da arquitetura do Agregador, separadas do estudo de caso para o card da home usar como capa
// sem levar o texto inteiro do estudo para o JS inicial.
import type { EstudoDeCaso } from "./tipos";

export const etapasAgregador: EstudoDeCaso["diagrama"]["etapas"] = [
  {
    titulo: "27 fontes, por dois caminhos",
    sub: "14 abertas pelo agendador na API, a cada 6 h; 13 que recusam servidor na nuvem, pelo coletor no PC, em lotes de 50",
  },
  { titulo: "API FastAPI", sub: "nota de 0 a 100, duplicadas e fila de IA", destaque: true },
  { titulo: "PostgreSQL", sub: "32 migrações, dados isolados por usuário" },
  { titulo: "React 19, WhatsApp e Telegram", sub: "lista com nota explicada, pipeline e avisos de vagas novas" },
];
