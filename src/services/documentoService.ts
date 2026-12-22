import { Documento } from '@/types/documentoTypes';
import { ArquivoMobile, montarUpload } from '@/utils/arquivo';
import { api, UPLOAD } from './api';
import { arquivoService } from './arquivoService';

/** Documentos internos do clube (só gestão). */
export const documentoService = {
  fetchDocumentos: async (): Promise<Documento[]> => (await api.get<Documento[]>('/api/buscar')).data,

  createDocumento: async (descricao: string, arquivo: File | ArquivoMobile): Promise<void> => {
    await api.post('/api/cadastrar', montarUpload(arquivo, { descricao }), UPLOAD);
  },

  /** Sem arquivo, mantém o PDF atual. */
  updateDocumento: async (id: string, descricao: string, arquivo: File | ArquivoMobile | null): Promise<void> => {
    await api.put('/api/atualizar', montarUpload(arquivo, { id, descricao }), UPLOAD);
  },

  deleteDocumento: async (id: string): Promise<void> => {
    await api.delete(`/api/apagar/${id}`);
  },

  baixarDocumento: (id: string): Promise<Blob> => arquivoService.baixar(`/api/documento/download/${id}`),
};
