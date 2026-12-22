import { api } from './api';

export const arquivoService = {
  /** Os arquivos exigem o token, então não dá para abrir a URL direto numa <Image> ou link. */
  baixar: async (url: string): Promise<Blob> => {
    const { data } = await api.get<Blob>(url, { responseType: 'blob', timeout: 60000 });
    return data;
  },
};
