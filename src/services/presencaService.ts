import { Aluno, PresencaData } from '@/types/presencaTypes';
import { api } from './api';

// O back-end usa "presenca" e "eventoDescricao"; as telas, "presente" e "descricaoEvento".
type AlunoResponse = Omit<Aluno, 'presente' | 'descricaoEvento'> & { presenca: boolean | null; eventoDescricao: string };

export const presencaService = {
  /** Atletas ativos da subdivisão do evento, marcados ou não. */
  fetchAlunosForEvent: async (eventoId: string): Promise<Aluno[]> => {
    const { data } = await api.get<AlunoResponse[]>(`/api/presenca/evento/${eventoId}`);
    return data.map(({ presenca, eventoDescricao, ...aluno }) => ({
      ...aluno,
      presente: presenca,
      descricaoEvento: eventoDescricao,
    }));
  },

  salvarPresenca: async (presencas: PresencaData[]): Promise<void> => {
    await api.post('/api/presenca/registrar', presencas);
  },
};
