/** Mesmos valores dos enums Posicao e SubDivisao do back-end. */
export interface DropdownItem {
  label: string;
  value: string;
}

export const POSICOES: DropdownItem[] = [
  { label: 'Goleiro', value: 'GOLEIRO' },
  { label: 'Zagueiro', value: 'ZAGUEIRO' },
  { label: 'Lateral Direito', value: 'LATERAL_DIREITO' },
  { label: 'Lateral Esquerdo', value: 'LATERAL_ESQUERDO' },
  { label: 'Ala Defensiva Direita', value: 'ALA_DEFENSIVA_DIREITA' },
  { label: 'Ala Defensiva Esquerda', value: 'ALA_DEFENSIVA_ESQUERDA' },
  { label: 'Volante', value: 'VOLANTE' },
  { label: 'Meia Central', value: 'MEIA_CENTRAL' },
  { label: 'Meia Atacante', value: 'MEIA_ATACANTE' },
  { label: 'Ponta Direita', value: 'PONTA_DIREITA' },
  { label: 'Ponta Esquerda', value: 'PONTA_ESQUERDA' },
  { label: 'Segundo Atacante', value: 'SEGUNDO_ATACANTE' },
  { label: 'Atacante', value: 'ATACANTE' },
];

export const SUBDIVISOES: DropdownItem[] = [
  { label: 'Sub-4', value: 'SUB_4' },
  { label: 'Sub-5', value: 'SUB_5' },
  { label: 'Sub-6', value: 'SUB_6' },
  { label: 'Sub-7', value: 'SUB_7' },
  { label: 'Sub-8', value: 'SUB_8' },
  { label: 'Sub-9', value: 'SUB_9' },
  { label: 'Sub-10', value: 'SUB_10' },
  { label: 'Sub-11', value: 'SUB_11' },
  { label: 'Sub-12', value: 'SUB_12' },
  { label: 'Sub-13', value: 'SUB_13' },
  { label: 'Sub-14', value: 'SUB_14' },
  { label: 'Sub-15', value: 'SUB_15' },
  { label: 'Sub-16', value: 'SUB_16' },
  { label: 'Sub-17', value: 'SUB_17' },
  { label: 'Sub-18', value: 'SUB_18' },
];

/** 'SUB_12' → 'Sub-12'. Valor desconhecido aparece como veio. */
const rotulo = (opcoes: DropdownItem[]) => (valor: string | null | undefined) =>
  opcoes.find((opcao) => opcao.value === valor)?.label ?? valor ?? 'Não informado';

export const rotuloPosicao = rotulo(POSICOES);
export const rotuloSubdivisao = rotulo(SUBDIVISOES);
