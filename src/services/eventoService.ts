import { Evento, EventoForm } from '@/types/eventoTypes';
import { api } from './api';

export const eventoService = {
  fetchEventos: async (): Promise<Evento[]> => (await api.get<Evento[]>('/api/eventos')).data,

  createEvento: async (dados: EventoForm): Promise<Evento> => (await api.post<Evento>('/api/eventos', dados)).data,

  updateEvento: async (id: string, dados: EventoForm): Promise<Evento> =>
    (await api.put<Evento>(`/api/eventos/${id}`, dados)).data,

  deleteEvento: async (id: string): Promise<void> => {
    await api.delete(`/api/eventos/${id}`);
  },
};
