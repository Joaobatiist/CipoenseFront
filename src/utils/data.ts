/** 2025-03-09 → 09/03/2025. Texto em outro formato volta igual. */
export function paraDataBr(data: string | null | undefined): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(data ?? '');
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : data ?? '';
}

/** 09/03/2025 → 2025-03-09. Devolve null se a data não existir. */
export function paraDataIso(data: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.trim());
  if (!partes) return null;
  const [, dia, mes, ano] = partes.map(Number);
  const valor = new Date(ano, mes - 1, dia);
  if (valor.getMonth() !== mes - 1 || valor.getDate() !== dia) return null;
  return `${partes[3]}-${partes[2]}-${partes[1]}`;
}

/** Hoje em yyyy-MM-dd, no horário do aparelho. */
export const hojeIso = () => {
  const agora = new Date();
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().split('T')[0];
};
