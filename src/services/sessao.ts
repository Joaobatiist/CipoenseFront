import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { Sessao, TokenPayload } from '@/types/authTypes';

const CHAVE_TOKEN = 'jwtToken';

export const obterToken = () => AsyncStorage.getItem(CHAVE_TOKEN);
export const salvarToken = (token: string) => AsyncStorage.setItem(CHAVE_TOKEN, token);
export const encerrarSessao = () => AsyncStorage.removeItem(CHAVE_TOKEN);

/** Usuário logado, ou null se não houver token válido. */
export async function lerSessao(): Promise<Sessao | null> {
  const token = await obterToken();
  if (!token) return null;
  try {
    const { userId, userName, roles, exp } = jwtDecode<TokenPayload>(token);
    const vencido = !exp || exp * 1000 <= Date.now();
    if (vencido || !roles?.[0]) return null;
    return { userId, userName, userRole: roles[0] };
  } catch {
    return null;
  }
}
