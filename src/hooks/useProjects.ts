// src/hooks/useProjects.ts
import { useEffect, useState } from "react";
import type { Project } from "@/components/projetos/tipos";

const API_URL = import.meta.env.VITE_API_URL || "/api";

/** Busca os projetos da API. `tentarDeNovo` refaz a busca depois de um erro. */
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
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
  }, [tentativa]);

  return { projects, loading, erro, tentarDeNovo: () => setTentativa((n) => n + 1) };
}
