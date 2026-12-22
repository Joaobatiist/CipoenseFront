/** 79999990000 → (79) 99999-0000. Texto em outro formato volta igual. */
export function formatarTelefone(telefone: string): string {
  const partes = /^(\d{2})(\d{4,5})(\d{4})$/.exec(telefone);
  return partes ? `(${partes[1]}) ${partes[2]}-${partes[3]}` : telefone;
}
