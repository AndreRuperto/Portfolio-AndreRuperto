// Logos dos projetos nas cores do site, na grade 64 × 64 (área viva de 9 a 55).
// Regra da família (docs/design/DESIGN.md, "Logos e cenas"): forma em creme sobre a placa de carvão e UMA peça acesa em
// brasa, como o ponto de "André.": a peça acesa é o que o projeto faz. Projeto que já tem marca mantém a forma dela.
// Projeto de cliente ou de empregador ganha um desenho do assunto, nunca a marca deles.
// Cores: {creme} forma · {brasa} peça acesa · {brasaEscura} e {cinza} apoio · {placa} recortes.

const g = (t, dentro) => `<g transform="${t}">${dentro}</g>`;
const c = (x, y, r, cor) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;
const r = (x, y, w, h, rx, cor) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${cor}"/>`;
const p = (d, cor) => `<path d="${d}" fill="${cor}"/>`;
const t = (d, cor, l = 5) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Arco de anel entre dois ângulos em graus (0 = topo, sentido horário). */
export function anel(cx, cy, raio, de, ate) {
  const pt = (a) => [cx + raio * Math.sin((a * Math.PI) / 180), cy - raio * Math.cos((a * Math.PI) / 180)].map((n) => +n.toFixed(2)).join(" ");
  return `M${pt(de)}A${raio} ${raio} 0 ${ate - de > 180 ? 1 : 0} 1 ${pt(ate)}`;
}
export function poligono(cx, cy, raio, lados, giro = 0) {
  return "M" + Array.from({ length: lados }, (_, i) => {
    const a = ((giro + (360 / lados) * i) * Math.PI) / 180;
    return `${+(cx + raio * Math.sin(a)).toFixed(2)} ${+(cy - raio * Math.cos(a)).toFixed(2)}`;
  }).join("L") + "Z";
}

// Naipe de paus centrado em (0,0), ~20 de altura.
const paus = (cor) => c(0, -5, 5, cor) + c(-5.4, 2.6, 5, cor) + c(5.4, 2.6, 5, cor) + p("M-1.6 0h3.2L4 11h-8Z", cor);

// Hemiciclo: três fileiras de cadeiras, a bancada acesa à direita.
const cadeiras = [[23, 9], [16.5, 7], [10, 5]].flatMap(([raio, n]) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / (n - 1);
    return c(+(32 + raio * Math.cos(a)).toFixed(2), +(44 - raio * Math.sin(a)).toFixed(2), 2.7, i / (n - 1) > 0.64 ? "{brasa}" : "{creme}");
  })).join("");

export const LOGOS = {
  "clareza-no-voto": ["Colchetes de revisão com um trecho grifado",
    p("M10 12h13v6.5h-6.5v27H23V52H10z M54 12H41v6.5h6.5v27H41V52h13z", "{creme}") +
    g("rotate(-4 32 32)", r(20, 25, 24, 14, 2, "{brasa}") + r(24, 30.5, 16, 3, 1.5, "{placa}"))],

  // Balança cuja coluna é um banco de dados (três discos): o escritório de um lado, o sistema do outro.
  "sistema-interno": ["Balança com a coluna feita de discos de banco de dados",
    t("M15 17 8.5 34M15 17l6.500 17M49 17l-6.500 17M49 17l6.500 17", "{cinza}", 2) +
    r(11, 14, 42, 5, 2.5, "{creme}") + c(32, 13, 4, "{creme}") +
    [23, 31, 39].map((y) => r(25.5, y, 13, 6, 3, "{creme}")).join("") + r(20, 48, 24, 5, 2.5, "{creme}") +
    p("M6.500 34h17a8.500 8.500 0 0 1-17 0Z", "{creme}") + p("M40.500 34h17a8.500 8.500 0 0 1-17 0Z", "{brasa}")],

  truco: ["Carta de baralho com o naipe de paus aceso",
    g("rotate(14 32 32)", r(21, 13, 27, 38, 4, "{brasaEscura}")) +
    g("rotate(-8 32 32)", r(17, 12, 28, 40, 4, "{creme}") + g("translate(31 32)", paus("{brasa}")))],

  "agregador-de-vagas": ["Monograma AV com o losango do meio aceso",
    g("translate(8.500 9.500) scale(.367)", p("M64 12c5 0 8 2 11 8l44 79c3 6 0 10-6 10H98c-4 0-6-1-8-5l-6-10-10 18c-4 8-16 8-20 0L44 94l-6 10c-2 4-4 5-8 5H15c-6 0-9-4-6-10l44-79c3-6 6-8 11-8ZM34 65h15l15 26 15-26h15l-22 39c-4 8-12 8-16 0L34 65Z", "{creme}").replace("/>", ' fill-rule="evenodd"/>') +
      p("m64 36 17 29-17 29-17-29Z", "{brasa}"))],

  "voa-ai": ["Rota pontilhada que sobe até um ponto aceso",
    t("M12 50h40", "{brasaEscura}", 4) +
    `<path d="M13 41C17 27 27 20 40 19.500" fill="none" stroke="{creme}" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 9.200"/>` +
    c(47, 19, 7, "{brasa}")],

  alice: ["Documento sob uma lupa acesa",
    p("M15 10h18l9 9v31a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z", "{creme}") + p("M33 10l9 9h-9Z", "{cinza}") +
    t("M18 24h12M18 31h7", "{placa}", 3) + c(39, 37, 13, "{placa}") +
    `<circle cx="39" cy="37" r="8" fill="none" stroke="{brasa}" stroke-width="5"/>` + t("m46 44 6.500 6.500", "{brasa}", 6)],

  "credenciamento-pncp": ["Árvore de decisão com um caminho aceso",
    t("M32 16 19 32 12 48M19 32l7 16M32 16l13 16-7 16", "{cinza}", 3) + t("M32 16l13 16 7 16", "{brasa}", 3) +
    r(26, 9, 12, 12, 3, "{creme}") + r(13.500, 26.500, 11, 11, 3, "{creme}") + r(39.500, 26.500, 11, 11, 3, "{creme}") +
    c(12, 49, 4.500, "{cinza}") + c(26, 49, 4.500, "{cinza}") + c(38.500, 49, 4.500, "{cinza}") + c(52, 49, 5.500, "{brasa}")],

  databola: ["Bola dentro de um gráfico de anel com a maior fatia acesa",
    t(anel(32, 32, 19.500, 6, 166), "{brasa}", 7).replace('linecap="round"', 'linecap="butt"') +
    t(anel(32, 32, 19.500, 176, 268), "{creme}", 7).replace('linecap="round"', 'linecap="butt"') +
    t(anel(32, 32, 19.500, 278, 356), "{cinza}", 7).replace('linecap="round"', 'linecap="butt"') +
    p(poligono(32, 32, 10.500, 5), "{creme}")],

  "painel-de-resultados": ["Hemiciclo de cadeiras com uma bancada acesa", cadeiras],

  "documentacao-api": ["Livro aberto com o marcador aceso",
    p("M30 17c-5-4-12-5-20-4v34c8-1 15 0 20 4Z", "{creme}") + p("M34 17c5-4 12-5 20-4v34c-8-1-15 0-20 4Z", "{creme}") +
    t("M15.500 22.500c3 0 6 .5 9 2M15.500 30.500c3 0 6 .5 9 2M15.500 38.500c3 0 6 .5 9 2", "{placa}", 2.600) +
    p("M41 11h8v22l-4-4-4 4Z", "{brasa}")],

  genetica: ["Fita de DNA em forma de ampulheta, com os degraus acesos",
    t("M22.500 19h19M26 26h12M26 38h12M22.500 45h19", "{brasa}", 4) +
    t("M19 11h26M19 53h26M20 11c0 13 24 29 24 42M44 11c0 13-24 29-24 42", "{creme}", 5)],

  "mangueira-peixoto": ["Guarda-chuva com um gomo aceso, pela proteção da previdência",
    p("M32 12C19 12 9.500 21 9 34c4-3.500 9.500-3.500 14 0 4-3.500 14-3.500 18 0 4.500-3.500 10-3.500 14 0-.5-13-10-22-23-22Z", "{creme}") +
    p("M32 12c-6 5-9 13-9 22 4-3.500 14-3.500 18 0 0-9-3-17-9-22Z", "{brasa}") + t("M32 9v3M32 34v14a5 5 0 0 0 10 0", "{creme}", 4)],

  "blue-mais": ["Nadador entre duas ondas, com a touca acesa",
    c(43, 22, 7, "{brasa}") + t("M13 31 25 20l12 11", "{creme}", 6) +
    t("M10 41c5.500-5 9-5 14.700 0s9 5 14.700 0 9-5 14.600 0", "{creme}", 5) + t("M10 51c5.500-5 9-5 14.700 0s9 5 14.700 0 9-5 14.600 0", "{cinza}", 5)],

  "controle-financeiro": ["Balão de conversa com uma moeda acesa",
    p("M18 11h28a8 8 0 0 1 8 8v19a8 8 0 0 1-8 8H29l-11 9v-9a8 8 0 0 1-8-8V19a8 8 0 0 1 8-8Z", "{creme}") +
    c(32, 28.500, 11.500, "{brasa}") + t("M36 24.500c-1-1.700-7.500-2.300-7.500 1s7.500 2.700 7.500 6-7 2.800-8 .8M32 20.500v2M32 34.500v2", "{placa}", 2.600)],

  triagegeist: ["Fantasma com a linha do pulso acesa",
    p("M13 53V30a19 19 0 0 1 38 0v23l-6.300-5-6.400 5-6.300-5-6.300 5-6.400-5Z", "{creme}") +
    t("M9 32h13l4 7 6-17 5 13 2-3h16", "{placa}", 9) + t("M9 32h13l4 7 6-17 5 13 2-3h16", "{brasa}", 4.500)],

  "pac-man": ["Pac-Man aceso comendo os quadrados do gráfico de contribuições",
    [[11, 11, "{cinza}"], [26, 11, "{creme}"], [41, 11, "{brasaEscura}"], [11, 26, "{brasaEscura}"], [41, 26, "{creme}"], [11, 41, "{creme}"], [26, 41, "{cinza}"], [41, 41, "{brasaEscura}"]]
      .map(([x, y, cor]) => r(x, y, 12, 12, 3, cor)).join("") + c(29, 32, 13, "{placa}") + p("M29 32 38.500 26A11 11 0 1 0 38.500 38Z", "{brasa}")],

  cronomapa: ["Órbita em C em volta de um globo, com o marcador do ano aceso",
    t(anel(32, 32, 20, 156, 402), "{creme}", 5) +
    `<g fill="none" stroke="{cinza}" stroke-width="3"><circle cx="32" cy="32" r="10.500"/><path d="M21.500 32h21M32 21.500c-6 6-6 15 0 21M32 21.500c6 6 6 15 0 21"/></g>` +
    p(poligono(45.500, 47.500, 7.500, 4), "{brasa}")],

  "good-cities": ["Gráfico de bolhas com uma cidade acesa",
    t("M12 11v41h41", "{cinza}", 4) + c(24, 40, 5.500, "{creme}") + c(31, 23, 7.500, "{creme}") + c(45, 33, 9, "{brasa}")],

  "cobra-o-l": ["Letra L com um sinal de conferido aceso",
    p("M13 11h11v31h26v11H13Z", "{creme}") + t("m31 24 7 7 14-16", "{brasa}", 6)],

  capi3d: ["Capivara com uma laranja na cabeça",
    c(27, 14.500, 6, "{brasa}") + p("M27 9c1-3 4-4 6-3.500-.5 2.500-3 4-6 3.500Z", "{creme}") +
    p("M14 25a5 5 0 0 1 8-4h14c10 0 18 5 18 14v7c0 6-4 9-10 9H22c-7 0-11-5-11-12 0-6 1-9 3-14Z", "{creme}") +
    c(30, 30, 2.400, "{placa}") + t("M48.500 33v3M45 44h8", "{placa}", 2.600) + t("M17 26.500c1-1.500 2.500-1.500 3.500 0", "{placa}", 2.400)],

  "segundo-cerebro": ["Meio círculo cheio ao lado de meio círculo em contorno, com o núcleo aceso",
    p("M29.500 11.500a20.500 20.500 0 0 0 0 41Z", "{creme}") + t("M36 14a18 18 0 0 1 0 36", "{creme}", 5) + c(40.500, 32, 6, "{brasa}")],

  "hipotese-de-riemann": ["Faixa entre duas linhas, com a linha do meio acesa e três zeros nela",
    t("M15 13v38M49 13v38", "{creme}", 5) + t("M32 11v42", "{brasa}", 4) + c(32, 19, 5, "{creme}") + c(32, 32, 5, "{creme}") + c(32, 45, 5, "{creme}")],
};
