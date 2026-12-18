import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { aoClicar, registrarPagina } from "@/lib/visitas";

/** Não desenha nada: avisa o servidor a cada página aberta e a cada clique em link de saída ou currículo. */
const RegistroDeVisitas = () => {
  const { pathname } = useLocation();
  useEffect(() => registrarPagina(), [pathname]);
  useEffect(() => {
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);
  return null;
};

export default RegistroDeVisitas;
