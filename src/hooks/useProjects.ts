// src/hooks/useProjects.ts
import { useEffect, useState } from "react";
import type { Project } from "@/components/projetos/tipos";

const API_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * Lista que o servidor já pôs no HTML da home (<script id="projetos-iniciais">). Vale só para a primeira
 * montagem: se a pessoa sair e voltar para a home sem recarregar, a lista vem da API, atualizada.
 */
let lidos: Project[] | null | undefined;
let consumidos = false;
function lerProjetosIniciais(): Project[] | null {
  if (consumidos || typeof document === "undefined") return null;
  if (lidos !== undefined) return lidos;
  lidos = null;
  const texto = document.getElementById("projetos-iniciais")?.textContent;
  if (!texto) return lidos;
  try {
    const dados = JSON.parse(texto);
    lidos = Array.isArray(dados) ? dados : null;
  } catch {
    lidos = null;
  }
  return lidos;
}

/** Só para testes: volta ao estado de página recém-carregada. */
export function _reiniciarProjetosIniciais() {
  lidos = undefined;
  consumidos = false;
}

/** Busca os projetos da API (ou usa os que vieram no HTML). `tentarDeNovo` refaz a busca depois de um erro. */
export function useProjects() {
  const [iniciais] = useState(lerProjetosIniciais);
  const [projects, setProjects] = useState<Project[]>(iniciais ?? []);
  const [loading, setLoading] = useState(!iniciais);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    consumidos = true;
    if (iniciais && tentativa === 0) return;
    let ativo = true;
    const fetchProjects = async () => {
      setLoading(true);
      setErro(false);
      try {
        const response = await fetch(`${API_URL}/projects`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (ativo) setProjects(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Erro ao carregar projetos:", error);
        if (ativo) setErro(true);
      } finally {
        if (ativo) setLoading(false);
      }
    };

    fetchProjects();
    return () => {
      ativo = false;
    };
  }, [tentativa, iniciais]);

  return { projects, loading, erro, tentarDeNovo: () => setTentativa((n) => n + 1) };
}
