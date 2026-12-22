import { useCallback, useEffect, useState } from 'react';
import { comunicadoService } from '@/services/comunicadoService';
import { eventoService } from '@/services/eventoService';
import { perfilService } from '@/services/perfilService';
import { MinhaAnalise } from '@/types/analiseTypes';
import { Comunicado } from '@/types/comunicadoTypes';
import { Evento } from '@/types/eventoTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';

export interface Secao<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Carrega uma seção da tela. Cada uma é independente: se uma falhar, as outras aparecem. */
function useSecao<T>(buscar: () => Promise<T>, erroPadrao: string) {
  const [secao, setSecao] = useState<Secao<T>>({ data: null, loading: true, error: null });
  useEffect(() => {
    buscar()
      .then((data) => setSecao({ data, loading: false, error: null }))
      .catch((error) => setSecao({ data: null, loading: false, error: mensagemDeErro(error, erroPadrao) }));
  }, [buscar, erroPadrao]);
  return [secao, setSecao] as const;
}

/** Sem dataAnalise, o atleta ainda não tem análise. */
const buscarAnalise = async (): Promise<MinhaAnalise | null> => {
  const analise = await perfilService.fetchMinhaAnalise();
  return analise.dataAnalise ? analise : null;
};

export function useInicioAtleta() {
  const [eventos] = useSecao<Evento[]>(eventoService.fetchEventos, 'Não foi possível carregar os treinos.');
  const [analise] = useSecao(buscarAnalise, 'Não foi possível carregar a análise.');
  const [comunicados, setComunicados] = useSecao<Comunicado[]>(
    comunicadoService.fetchComunicados,
    'Não foi possível carregar os comunicados.'
  );

  const ocultarComunicado = useCallback(
    async (id: string) => {
      try {
        await comunicadoService.ocultarComunicado(id);
        setComunicados((prev) => ({ ...prev, data: prev.data?.filter((c) => c.id !== id) ?? null }));
        avisar.info('Comunicado oculto.');
      } catch (error) {
        avisar.erro(mensagemDeErro(error, 'Não foi possível ocultar o comunicado.'));
      }
    },
    [setComunicados]
  );

  return { eventos, analise, comunicados, ocultarComunicado };
}
