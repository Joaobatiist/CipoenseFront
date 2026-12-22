import { router } from 'expo-router';
import { useCallback } from 'react';
import { ROUTES } from '@/constants/routes';
import { encerrarSessao } from '@/services/sessao';
import { avisar } from '@/utils/aviso';

export function useSair() {
  return useCallback(async () => {
    await encerrarSessao();
    avisar.sucesso('Você saiu da sua conta.');
    router.replace(ROUTES.inicio);
  }, []);
}
