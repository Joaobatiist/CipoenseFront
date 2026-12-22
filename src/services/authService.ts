import { LoginCredentials, Sessao } from '@/types/authTypes';
import { api } from './api';
import { lerSessao, salvarToken } from './sessao';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<Sessao> => {
    const { data } = await api.post<{ jwt: string }>('/auth/login', credentials);
    await salvarToken(data.jwt);
    const sessao = await lerSessao();
    if (!sessao) throw new Error('Token inválido.');
    return sessao;
  },
};
