/** Atleta na chamada de um evento. */
export interface Aluno {
  id: string | null; // null enquanto a presença não foi marcada
  atletaId: string;
  nome: string;
  presente: boolean | null;
  eventoId: string;
  descricaoEvento: string;
}

export interface PresencaData {
  atletaId: string;
  presente: boolean;
  eventoId: string;
}

export type ViewMode = 'registro' | 'historico';
