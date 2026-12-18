// Avisa o servidor das páginas abertas e dos cliques importantes, para o painel em /admin/visitas.
// Sem cookie e sem identificador: "visita" é uma página aberta por quem chegou de fora do site.
const API_URL = import.meta.env.VITE_API_URL || "/api";

function enviar(dados: Record<string, unknown>) {
  try {
    // Navegador com o login do admin é o do próprio André: não conta.
    if (location.pathname.startsWith("/admin") || localStorage.getItem("admin_token")) return;
    const corpo = new Blob([JSON.stringify({ caminho: location.pathname, ...dados })], { type: "application/json" });
    // sendBeacon termina o envio mesmo quando o clique tira a pessoa da página.
    navigator.sendBeacon(`${API_URL}/visitas`, corpo);
  } catch {
    // Armazenamento bloqueado ou navegador antigo: perde a contagem, nunca atrapalha a página.
  }
}

function hostDe(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

let primeira = true;

export function registrarPagina() {
  const chegou = primeira;
  primeira = false;
  const referencia = hostDe(document.referrer);
  const navegacao = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (chegou && navegacao?.type === "reload") return; // F5 não é página nova
  const entrada = chegou && referencia !== location.hostname && navegacao?.type !== "back_forward";
  const fonte = new URLSearchParams(location.search).get("utm_source") ?? undefined;
  enviar({ tipo: "pagina", entrada, ...(entrada && { referencia, fonte }) });
}

export const registrarClique = (alvo: string) => enviar({ tipo: "clique", alvo });

/** Nome do clique para o painel, ou null quando o link é interno e a própria página já conta. */
export function alvoDoLink(href: string): string | null {
  if (href.startsWith("mailto:")) return "email";
  let url: URL;
  try {
    url = new URL(href, location.href);
  } catch {
    return null;
  }
  if (url.pathname.startsWith("/curriculo/")) return url.pathname.includes("Dados") ? "curriculo-dados" : "curriculo-full-stack";
  const host = url.hostname.replace(/^www\./, "");
  if (!url.protocol.startsWith("http") || url.hostname === location.hostname) return null;
  if (host === "wa.me") return "whatsapp";
  const rede = /^(github|linkedin|instagram)\.com$/.exec(host);
  return rede ? rede[1] : `site:${host}`;
}

export function aoClicar(evento: MouseEvent) {
  const link = (evento.target as Element | null)?.closest?.("a[href]");
  const alvo = link && alvoDoLink(link.getAttribute("href")!);
  if (alvo) registrarClique(alvo);
}
