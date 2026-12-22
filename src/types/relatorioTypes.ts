/** Notas de 1 a 5. */
export interface RelatorioDesempenho {
  id: string;
  controle: number;
  recepcao: number;
  dribles: number;
  passe: number;
  tiro: number;
  cruzamento: number;
  giro: number;
  manuseioDeBola: number;
  forcaChute: number;
  gerenciamentoDeGols: number;
  jogoOfensivo: number;
  jogoDefensivo: number;
}

/** Notas de 1 a 5. */
export interface RelatorioTaticoPsicologico {
  id: string;
  esportividade: number;
  disciplina: number;
  foco: number;
  confianca: number;
  tomadaDecisoes: number;
  compromisso: number;
  lideranca: number;
  trabalhoEmEquipe: number;
  atributosFisicos: number;
  atuarSobPressao: number;
}

export interface AvaliacaoGeral {
  id: string;
  atletaId: string;
  nomeAtleta: string;
  userName: string; // avaliador
  dataAvaliacao: string; // dd-MM-yyyy
  periodoTreino: string;
  subDivisao: string | null;
  posicao: string | null;
  feedbackTreinador: string;
  feedbackAvaliador: string;
  pontosFortes: string;
  pontosFracos: string;
  areasAprimoramento: string;
  metasObjetivos: string;
  relatorioDesempenho: RelatorioDesempenho | null;
  relatorioTaticoPsicologico: RelatorioTaticoPsicologico | null;
}

/** Subdivisão e posição o back-end pega do próprio atleta. dataAvaliacao vai em yyyy-MM-dd. */
export type AvaliacaoGeralForm = Omit<
  AvaliacaoGeral,
  'id' | 'nomeAtleta' | 'subDivisao' | 'posicao' | 'relatorioDesempenho' | 'relatorioTaticoPsicologico'
> & {
  relatorioDesempenho: Omit<RelatorioDesempenho, 'id'>;
  relatorioTaticoPsicologico: Omit<RelatorioTaticoPsicologico, 'id'>;
};
