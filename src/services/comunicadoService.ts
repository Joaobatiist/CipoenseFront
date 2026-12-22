import { Comunicado, ComunicadoForm, Participante } from '@/types/comunicadoTypes';
import { api } from './api';

/** O back-end recebe os destinatários separados por tipo. */
const paraRequest = ({ assunto, mensagem, destinatarios }: ComunicadoForm) => {
  const idsDoTipo = (tipo: string) => destinatarios.filter((d) => d.tipo.toUpperCase() === tipo).map((d) => d.id);
  return {
    assunto: assunto.trim(),
    mensagem: mensagem.trim(),
    atletasIds: idsDoTipo('ATLETA'),
    coordenadorIds: idsDoTipo('COORDENADOR'),
    supervisorIds: idsDoTipo('SUPERVISOR'),
    tecnicoIds: idsDoTipo('TECNICO'),
  };
};

export const comunicadoService = {
  fetchComunicados: async (): Promise<Comunicado[]> => (await api.get<Comunicado[]>('/api/comunicados')).data,

  fetchDestinatarios: async (): Promise<Participante[]> =>
    (await api.get<Participante[]>('/api/usuarios-para-comunicado')).data,

  createComunicado: async (dados: ComunicadoForm): Promise<Comunicado> =>
    (await api.post<Comunicado>('/api/comunicados', paraRequest(dados))).data,

  updateComunicado: async (id: string, dados: ComunicadoForm): Promise<Comunicado> =>
    (await api.put<Comunicado>(`/api/comunicados/${id}`, paraRequest(dados))).data,

  /** Tira só da lista de quem pediu. */
  ocultarComunicado: async (id: string): Promise<void> => {
    await api.put(`/api/comunicados/ocultar/${id}`);
  },

  /** Apaga para todos. */
  deleteComunicado: async (id: string): Promise<void> => {
    await api.delete(`/api/comunicados/${id}`);
  },
};
