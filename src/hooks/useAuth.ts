import { useEffect, useState } from 'react';
import { GESTAO } from '@/constants/routes';
import { lerSessao } from '@/services/sessao';
import { Sessao } from '@/types/authTypes';

/** Quem está logado e o que o cargo permite. O back-end confere tudo de novo. */
export function useAuth() {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    lerSessao()
      .then(setSessao)
      .finally(() => setIsLoading(false));
  }, []);

  const userRole = sessao?.userRole ?? null;
  return {
    isLoading,
    userId: sessao?.userId ?? null,
    userName: sessao?.userName || 'Usuário',
    userRole,
    isGestao: userRole !== null && GESTAO.includes(userRole),
  };
}
