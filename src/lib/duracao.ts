/** Meses desde o ano zero, lidos direto do texto AAAA-MM-DD. */
const mesesDoTexto = (data: string) => {
  const [ano, mes] = data.split("-").map(Number);
  return ano * 12 + (mes - 1);
};

/**
 * Duração entre duas datas AAAA-MM-DD; sem fim, conta até hoje.
 * `new Date("2024-01-01")` é meia-noite em UTC, ou seja, 31/12/2023 no Brasil: por isso data fixa não passa por Date.
 */
export const calculateDuration = (startDate: string, endDate: string | null) => {
  const hoje = new Date();
  const fim = endDate ? mesesDoTexto(endDate) : hoje.getFullYear() * 12 + hoje.getMonth();
  const months = fim - mesesDoTexto(startDate);

  if (months < 12) {
    return `(${months} ${months === 1 ? "mês" : "meses"})`;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (remainingMonths === 0) {
    return `(${years} ${years === 1 ? "ano" : "anos"})`;
  }

  return `(${years} ${years === 1 ? "ano" : "anos"} e ${remainingMonths} ${remainingMonths === 1 ? "mês" : "meses"})`;
};
