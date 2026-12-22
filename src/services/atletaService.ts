import { AtletaProfile, AtletaResumo, AtletaUpdate, DocumentoAtleta } from '@/types/atletaTypes';
import { ArquivoMobile, montarUpload } from '@/utils/arquivo';
import { api, UPLOAD } from './api';

/** Atletas na visão da equipe. O próprio atleta usa perfilService. */
export const atletaService = {
  cadastrar: async (dados: object): Promise<void> => {
    await api.post('/api/cadastro', dados);
  },

  fetchAtletas: async (): Promise<AtletaProfile[]> =>
    (await api.get<AtletaProfile[]>('/api/supervisor/atletas')).data,

  /** Igual à lista, mais a foto. */
  fetchAtletaById: async (id: string): Promise<AtletaProfile> =>
    (await api.get<AtletaProfile>(`/api/supervisor/atletas/${id}`)).data,

  updateAtleta: async (id: string, dados: AtletaUpdate): Promise<void> => {
    await api.put(`/api/supervisor/atletas/${id}`, dados);
  },

  /** Não apaga o histórico: o atleta sai das listas e perde o acesso. */
  inativarAtleta: async (id: string): Promise<void> => {
    await api.delete(`/api/supervisor/atletas/deletar/${id}`);
  },

  uploadPdf: async (id: string, arquivo: File | ArquivoMobile): Promise<DocumentoAtleta> =>
    (await api.post<DocumentoAtleta>(`/api/supervisor/atletas/${id}/documento-pdf`, montarUpload(arquivo), UPLOAD)).data,

  deleteMainPdf: async (id: string): Promise<void> => {
    await api.delete(`/api/supervisor/atletas/${id}/documento-pdf`);
  },

  fetchResumo: async (): Promise<AtletaResumo[]> => (await api.get<AtletaResumo[]>('/api/atletas/listagem')).data,

  fetchSubdivisoes: async (): Promise<string[]> => (await api.get<string[]>('/api/atletas/subdivisoes')).data,

  fetchPosicoes: async (): Promise<string[]> => (await api.get<string[]>('/api/atletas/posicoes')).data,
};
