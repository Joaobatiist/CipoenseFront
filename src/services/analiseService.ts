import { AnaliseIa } from '@/types/analiseTypes';
import { api } from './api';

/** Análises geradas pela IA depois de cada avaliação. */
export const analiseService = {
  fetchAnalises: async (atletaEmail: string): Promise<AnaliseIa[]> =>
    (await api.get<AnaliseIa[]>(`/api/analises/atleta/${encodeURIComponent(atletaEmail)}`)).data,

  updateAnalise: async (id: string, respostaIA: string): Promise<AnaliseIa> =>
    (await api.put<AnaliseIa>(`/api/analises/Atualizar/${id}`, { respostaIA })).data,

  deleteAnalise: async (id: string): Promise<void> => {
    await api.delete('/api/analises/delete', { params: { id } });
  },
};
