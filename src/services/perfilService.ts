import { MinhaAnalise } from '@/types/analiseTypes';
import { AtletaProfile } from '@/types/atletaTypes';
import { ArquivoMobile, montarUpload } from '@/utils/arquivo';
import { api, UPLOAD } from './api';

/** Dados do próprio atleta logado. */
export const perfilService = {
  fetchPerfil: async (): Promise<AtletaProfile> => (await api.get<AtletaProfile>('/api/atleta/profile')).data,

  /** Devolve a foto pronta para exibir. */
  enviarFoto: async (arquivo: File | ArquivoMobile): Promise<string> =>
    (await api.post<string>('/api/atleta/profile/photo', montarUpload(arquivo), UPLOAD)).data,

  fetchMinhaAnalise: async (): Promise<MinhaAnalise> =>
    (await api.get<MinhaAnalise>('/api/atleta/minha-analise')).data,
};
