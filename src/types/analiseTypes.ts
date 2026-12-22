export interface AnaliseIa {
  id: string;
  atletaEmail: string;
  prompt: string;
  respostaIA: string;
  dataAnalise: string;
}

/** Última análise do atleta logado. Sem análise ainda, dataAnalise vem null. */
export interface MinhaAnalise {
  atletaEmail: string;
  nomeAtleta: string;
  analiseDesempenhoIA: string;
  dataAnalise: string | null;
}
