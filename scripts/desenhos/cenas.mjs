// Cenas dos estudos de caso (480 × 480): a história do projeto num desenho só, com a mesma regra das logos:
// tudo em creme e carvão, e só o resultado do projeto aceso em brasa. Sem número inventado e sem marca de terceiros.
import { anel, poligono } from "./logos.mjs";

const g = (tr, dentro) => `<g transform="${tr}">${dentro}</g>`;
const r = (x, y, w, h, rx, cor, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${cor}" ${extra}/>`;
const c = (x, y, raio, cor, extra = "") => `<circle cx="${x}" cy="${y}" r="${raio}" fill="${cor}" ${extra}/>`;
const p = (d, cor, extra = "") => `<path d="${d}" fill="${cor}" ${extra}/>`;
const t = (d, cor, l = 4, extra = "") => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const borda = `stroke="{bordaClara}" stroke-width="2"`;
const brilho = (cx, cy, raio) => `<defs><radialGradient id="b"><stop offset="0" stop-color="{brasa}" stop-opacity=".3"/><stop offset="1" stop-color="{brasa}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${raio}" fill="url(#b)"/>`;

// Cartão de vaga: logo da empresa, duas linhas e um selo.
const vaga = (x, y, giro, fundo = "{elevado}", traco = "{cinza}") =>
  g(`translate(${x} ${y}) rotate(${giro})`, r(-46, -28, 92, 56, 9, fundo, borda) + r(-36, -18, 18, 18, 5, traco) + r(-10, -17, 44, 6, 3, traco) + r(-10, -6, 28, 5, 2.5, traco) + r(-36, 10, 34, 8, 4, traco));

const agregador = brilho(240, 400, 150) +
  vaga(88, 62, -14) + vaga(214, 44, 6) + vaga(350, 58, -7) + vaga(420, 124, 16) + vaga(146, 128, 9, "{placa}") + vaga(286, 124, -11, "{placa}") + vaga(58, 154, -20, "{placa}") +
  g("translate(228 186) rotate(12)", r(-40, -24, 80, 48, 8, "{elevado}", borda) + r(-30, -14, 16, 16, 4, "{areia}") + r(-6, -13, 36, 6, 3, "{areia}") + r(-6, -2, 24, 5, 2.5, "{areia}")) +
  // funil em V, a letra da marca
  p("M66 196h66l108 134 108-134h66L262 372a28 28 0 0 1-44 0Z", "{creme}") +
  p("M240 246l30 38-30 38-30-38Z", "{brasa}") +
  t("M240 392v10", "{brasa}", 5) +
  g("translate(240 436)", r(-84, -28, 168, 60, 12, "{brasa}") + r(-70, -14, 30, 30, 8, "{base}") + r(-28, -11, 56, 8, 4, "{base}") + r(-28, 5, 36, 7, 3.5, "{base}") +
    `<circle cx="56" cy="2" r="15" fill="none" stroke="{brasaEscura}" stroke-width="6"/>` + t(anel(56, 2, 15, 0, 300), "{base}", 6));

const disco = (y) => r(206, y, 68, 34, 17, "{creme}") + t(`M222 ${y + 17}h20`, "{areia}", 5);
const planilha = (x, y, giro) => g(`translate(${x} ${y}) rotate(${giro})`, r(-34, -26, 68, 52, 5, "{areia}") + r(-34, -26, 68, 13, 5, "{cinza}") + t("M-34 0h68M-34 13h68M-12-13v39M12-13v39", "{cinza}", 2.5));
const cilindro = (x, y) => g(`translate(${x} ${y})`, p("M-25-26v52c0 14 50 14 50 0v-52Z", "{cinza}") + `<ellipse cx="0" cy="-26" rx="25" ry="9" fill="{areia}"/>` + t("M-25-8c0 13 50 13 50 0M-25 10c0 13 50 13 50 0", "{elevado}", 3));
const sistemaInterno = brilho(372, 236, 140) +
  // chão
  t("M60 440h360", "{borda}", 4) +
  // coluna: discos do banco
  [162, 202, 242, 282, 322].map(disco).join("") + p("M186 364h108l22 48H164Z", "{creme}") + r(144, 408, 192, 28, 8, "{creme}") +
  // travessão e pratos, mais baixo do lado do sistema
  g("rotate(5 240 118)", r(84, 108, 312, 18, 9, "{creme}")) + c(240, 116, 25, "{creme}") + c(240, 116, 10, "{placa}") +
  t("M106 108 46 276M106 108l60 168", "{cinza}", 3) + t("M374 131l-62 170M374 131l62 170", "{cinza}", 3) +
  // prato da esquerda: planilhas e banco antigo empilhados
  cilindro(82, 240) + planilha(128, 246, 10) + planilha(104, 194, -14) +
  p("M38 276h136a68 46 0 0 1-136 0Z", "{elevado}", borda) +
  // prato da direita: um painel só
  r(318, 196, 112, 102, 10, "{brasa}") + r(330, 208, 50, 9, 4.5, "{base}") + c(414, 212, 5, "{base}") +
  r(332, 262, 14, 24, 3, "{base}") + r(354, 246, 14, 40, 3, "{base}") + r(376, 254, 14, 32, 3, "{base}") + r(398, 230, 14, 56, 3, "{base}") +
  p("M304 301h140a70 46 0 0 1-140 0Z", "{creme}");

const linhas = [[150, 90, 34], [174, 96, 46], [198, 70, 28], [222, 100, 40], [292, 96, 30], [316, 98, 44], [340, 78, 36], [364, 106, 30]];
const clareza = brilho(240, 254, 190) +
  // Congresso ao fundo: as torres, a cúpula e a cúpula invertida
  t("M20 416h440", "{borda}", 4) + r(18, 372, 444, 14, 2, "{bordaClara}") + r(36, 386, 408, 30, 0, "{elevado}") +
  p("M26 372a51 40 0 0 1 102 0Z", "{cinza}") + p("M352 332h106a53 40 0 0 1-106 0Z", "{cinza}") +
  // nota fiscal comprida
  p("M136 44h208v372l-17.300-14-17.400 14-17.300-14-17.300 14-17.400-14-17.300 14-17.300-14-17.400 14-17.300-14-17.300 14-17.400-14-17.300 14Z", "{creme}") +
  r(160, 68, 74, 14, 4, "{elevado}") + r(160, 92, 118, 8, 4, "{areia}") + t("M160 122h160", "{areia}", 3, `stroke-dasharray="2 9"`) +
  linhas.map(([y, a, b]) => r(160, y - 6, a, 8, 4, "{areia}") + r(320 - b, y - 6, b, 8, 4, "{areia}")).join("") +
  // o trecho grifado, com os colchetes da marca em volta
  g("rotate(-3 240 252)", r(112, 234, 256, 38, 5, "{brasa}") + r(134, 248, 122, 10, 5, "{base}") + r(296, 248, 50, 10, 5, "{base}")) +
  p("M62 176h52v22H86v112h28v22H62Z M418 176h-52v22h28v112h-28v22h52Z", "{creme}", `stroke="{base}" stroke-width="8" paint-order="stroke"`);

// Anel: 52,2% aceso é o acerto do modelo no teste (src/data/estudos/databola.ts), não uma fatia inventada.
const acerto = 0.522 * 360;
const databola = brilho(240, 206, 210) +
  // meio campo visto de cima, em perspectiva
  p("M104 300h272l84 156H20Z", "{placa}", borda) + t("M171 300l-22 60h182l-22-60M206 300l-6 22h80l-6-22", "{cinza}", 3) + t("M196 360c12 22 76 22 88 0", "{cinza}", 3) + `<ellipse cx="240" cy="456" rx="74" ry="26" fill="none" stroke="{cinza}" stroke-width="3" clip-path="url(#campo)"/><clipPath id="campo"><path d="M104 300h272l84 156H20Z"/></clipPath>` +
  `<ellipse cx="240" cy="394" rx="76" ry="10" fill="{base}" opacity=".7"/>` +
  // a bola e o anel
  c(240, 206, 172, "{base}") +
  t(anel(240, 206, 150, 2, acerto - 2), "{brasa}", 34).replace('linecap="round"', 'linecap="butt"') +
  t(anel(240, 206, 150, acerto + 2, 358), "{elevado}", 34).replace('linecap="round"', 'linecap="butt"') +
  c(240, 206, 112, "{creme}") +
  `<clipPath id="bola"><circle cx="240" cy="206" r="112"/></clipPath><g clip-path="url(#bola)">` +
  p(poligono(240, 206, 42, 5), "{base}") +
  [0, 72, 144, 216, 288].map((a) => g(`rotate(${a} 240 206)`, t("M240 164v-34", "{base}", 6) + p("M240 130 204 108 214 70h52l10 38Z", "{base}") + t("M204 108 157.900 141.500", "{base}", 6))).join("") + `</g>`;

const balao = (x, y, corpo, miolo) => g(`translate(${x} ${y})`, p(corpo, "{elevado}", borda) + miolo);
const segundoCerebro = brilho(240, 236, 150) +
  // três assistentes, três propostas
  balao(88, 66, "M-46-36h92a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14H8l-16 18v-18h-38a14 14 0 0 1-14-14v-36a14 14 0 0 1 14-14Z", r(-38, -18, 62, 7, 3.5, "{areia}") + r(-38, -2, 42, 7, 3.5, "{areia}")) +
  balao(240, 58, "M0-42c36 0 62 18 62 42S36 42 10 42L-6 58V42c-34-1-56-18-56-42s26-42 62-42Z", c(-22, 0, 6, "{areia}") + c(0, 0, 6, "{areia}") + c(22, 0, 6, "{areia}")) +
  balao(392, 66, "M-60-36H60v64H10L-6 46V28h-54Z", t("m-34-14 14 10-14 10M-8 8h26", "{areia}", 6)) +
  t("M88 126c4 34 60 30 104 52M240 128v34M392 126c-4 34-60 30-104 52", "{cinza}", 4, `stroke-dasharray=".1 11"`) +
  // o carimbo: só ele grava
  c(240, 190, 25, "{brasa}") + p("M229 206h22l9 46h-40Z", "{brasa}") + r(176, 248, 128, 26, 9, "{brasa}") + r(188, 278, 104, 9, 3, "{brasaEscura}") +
  // o caderno
  p("M232 326c-46-26-104-30-172-20v132c68-10 126-6 172 20Z", "{creme}") + p("M248 326c46-26 104-30 172-20v132c-68-10-126-6-172 20Z", "{creme}") +
  t("M92 338c36-3 70 0 104 12M92 364c36-3 70 0 104 12M92 390c30-2 56 0 80 7", "{areia}", 6) +
  // a marca aprovada na página da direita
  g("translate(334 378) rotate(-7)", `<rect x="-52" y="-37" width="104" height="74" rx="10" fill="none" stroke="{brasa}" stroke-width="6"/>` + t("m-20 0 14 14 26-28", "{brasa}", 9));

// Os dez primeiros zeros da zeta acima do eixo real, nas alturas conhecidas.
const ZEROS = [14.13, 21.02, 25.01, 30.42, 32.94, 37.59, 40.92, 43.33, 48.01, 49.77];
const riemann = brilho(240, 150, 190) +
  p("M184 24h112l28 252H156Z", "{elevado}") + t("M240 24v252", "{brasa}", 4) +
  ZEROS.map((z) => c(240, +(276 - z * 4.9).toFixed(1), 5.5, "{brasa}", `stroke="{base}" stroke-width="2"`)).join("") +
  t("M40 440h400", "{borda}", 4) + r(108, 270, 264, 142, 14, "{creme}") + r(120, 282, 240, 118, 6, "{base}") +
  [0, 1, 2, 3, 4].map((i) => t(`m136 ${300 + i * 20} 5 5 9-10`, "{brasa}", 4) + r(162, 296 + i * 20, [150, 176, 112, 160, 128][i], 8, 4, "{areia}")).join("") +
  p("M216 412h48l8 28h-64Z", "{creme}") + r(396, 396, 34, 42, 6, "{areia}") + t("M430 406c16 0 16 22 0 22", "{areia}", 5);

export const CENAS = {
  "agregador-de-vagas": ["Muitos cartões de vaga caem num funil em V, e sai um só, aceso, com a nota", agregador],
  "sistema-interno": ["Balança com planilhas e um banco antigo num prato e um painel aceso no outro; a coluna é uma pilha de discos de banco de dados", sistemaInterno],
  "clareza-no-voto": ["Nota de gastos em frente ao Congresso, com uma linha grifada entre colchetes", clareza],
  databola: ["Bola de futebol dentro de um anel com 52,2% aceso, o acerto do modelo, sobre meio campo", databola],
  "segundo-cerebro": ["Três assistentes mandam propostas para um caderno, e só passa o que recebe o carimbo aceso", segundoCerebro],
  "hipotese-de-riemann": ["Um computador numa mesa com cinco linhas conferidas, e dele sobe uma linha acesa com os dez primeiros zeros alinhados", riemann],
};
