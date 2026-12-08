// src/components/projetos/FullPageViewer.tsx
import { ChevronDown, ChevronsDown, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const SLOW_SPEED = 2;  // px por frame
const FAST_SPEED = 8;  // px por frame

/**
 * Tela inteira de um projeto, num diálogo. A área rola de forma nativa (toque, roda do mouse, setas, PageDown);
 * os botões "Devagar" e "Rápido" rolam sozinhos enquanto estão pressionados (mouse ou dedo).
 * Esc fecha, o foco fica preso no diálogo e volta para o card ao fechar.
 */
export default function FullPageViewer({ src, titulo, onClose }: { src: string; titulo: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const animRef = useRef<number>(0);
  const [showTip, setShowTip] = useState(true);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    fecharRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(animRef.current);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    const area = areaRef.current;
    if (area && document.activeElement === area) {
      const pagina = area.clientHeight * 0.9;
      const destino: Record<string, number> = {
        ArrowDown: area.scrollTop + 60,
        ArrowUp: area.scrollTop - 60,
        PageDown: area.scrollTop + pagina,
        PageUp: area.scrollTop - pagina,
        " ": area.scrollTop + (e.shiftKey ? -pagina : pagina),
        Home: 0,
        End: area.scrollHeight,
      };
      if (e.key in destino) {
        e.preventDefault();
        area.scrollTo({ top: destino[e.key] });
        return;
      }
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focaveis = dialogRef.current.querySelectorAll<HTMLElement>('button, [tabindex="0"]');
    if (focaveis.length === 0) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  const rolar = useCallback((velocidade: number) => {
    cancelAnimationFrame(animRef.current);
    const tick = () => {
      const area = areaRef.current;
      if (!area) return;
      area.scrollTop += velocidade;
      if (area.scrollTop + area.clientHeight < area.scrollHeight) animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  const parar = useCallback(() => cancelAnimationFrame(animRef.current), []);

  // Pelo teclado, Enter/Espaço no botão dá um passo de rolagem.
  const passo = (velocidade: number) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      areaRef.current?.scrollBy({ top: velocidade * 60, behavior: "smooth" });
    }
  };

  const botaoRolagem = (velocidade: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      rolar(velocidade);
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    onKeyDown: passo(velocidade),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Tela completa de ${titulo}`}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        ref={fecharRef}
        onClick={onClose}
        className="absolute top-4 right-4 min-h-11 min-w-11 flex items-center justify-center text-white hover:text-primary transition-colors z-20"
        aria-label="Fechar"
      >
        <X className="w-8 h-8 text-primary" />
      </button>

      {showTip && (
        <div
          className="absolute top-4 left-4 right-16 md:left-1/2 md:right-auto md:-translate-x-1/2 z-30 bg-primary text-primary-foreground px-5 py-3 rounded-xl text-sm font-medium shadow-lg flex items-center gap-3 max-w-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <span>Role a imagem ou segure os botões abaixo para descer pela página.</span>
          <button
            onClick={() => setShowTip(false)}
            aria-label="Fechar a dica"
            className="shrink-0 min-h-11 min-w-11 flex items-center justify-center hover:opacity-70 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div
        ref={areaRef}
        tabIndex={0}
        aria-label="Imagem da página; use as setas para rolar"
        className="relative overflow-y-auto overscroll-contain rounded-lg max-w-6xl w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        style={{ maxHeight: "80vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <img src={src} alt={`Tela completa de ${titulo}`} className="w-full" />
      </div>

      <div className="flex gap-4 mt-4" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          {...botaoRolagem(SLOW_SPEED)}
          className="flex items-center gap-2 min-h-11 px-5 rounded-xl font-medium transition-colors select-none touch-none bg-card border border-border text-foreground hover:border-primary/50"
        >
          <ChevronDown className="w-5 h-5" />
          Devagar
        </button>
        <button
          type="button"
          {...botaoRolagem(FAST_SPEED)}
          className="flex items-center gap-2 min-h-11 px-5 rounded-xl font-medium transition-colors select-none touch-none bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <ChevronsDown className="w-5 h-5" />
          Rápido
        </button>
      </div>
    </div>
  );
}
