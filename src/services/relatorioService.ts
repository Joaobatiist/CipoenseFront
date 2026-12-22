import { AvaliacaoGeral, AvaliacaoGeralForm } from '@/types/relatorioTypes';
import { api } from './api';

export const relatorioService = {
  fetchAvaliacoes: async (): Promise<AvaliacaoGeral[]> =>
    (await api.get<AvaliacaoGeral[]>('/api/relatoriogeral/listar')).data,

  fetchAvaliacaoById: async (id: string): Promise<AvaliacaoGeral> =>
    (await api.get<AvaliacaoGeral>(`/api/relatoriogeral/buscarporid/${id}`)).data,

  /** Responde assim que salva; a análise da IA fica pronta depois. */
  createAvaliacao: async (dados: AvaliacaoGeralForm): Promise<AvaliacaoGeral> =>
    (await api.post<AvaliacaoGeral>('/api/relatoriogeral/cadastrar', dados)).data,

  deleteAvaliacao: async (id: string): Promise<void> => {
    await api.delete(`/api/relatoriogeral/deletarporid/${id}`);
  },
};
