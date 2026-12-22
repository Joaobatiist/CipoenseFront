import axios, { isAxiosError } from 'axios';
import { router } from 'expo-router';
import { ROUTES } from '@/constants/routes';
import { avisar } from '@/utils/aviso';
import { encerrarSessao, obterToken } from './sessao';

const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL;
if (!baseURL) console.warn('Defina EXPO_PUBLIC_API_BASE_URL no .env.');

/** Único cliente HTTP do app: põe o token em tudo e trata sessão expirada. */
export const api = axios.create({ baseURL, timeout: 15000 });

/** Configuração para envio de arquivos, que pode demorar mais. */
export const UPLOAD = { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 };

api.interceptors.request.use(async (config) => {
  const token = await obterToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 = sem login válido. 403 = logado, mas sem permissão: a tela mostra a mensagem e o login continua.
api.interceptors.response.use(undefined, async (error) => {
  const sessaoExpirada = isAxiosError(error) && error.response?.status === 401 && !error.config?.url?.includes('/auth/login');
  if (sessaoExpirada) {
    await encerrarSessao();
    avisar.erro('Sua sessão expirou. Faça login novamente.');
    router.replace(ROUTES.login);
  }
  return Promise.reject(error);
});
