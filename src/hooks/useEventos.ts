import { useCallback, useEffect, useState } from 'react';
import { eventoService } from '@/services/eventoService';
import { Evento, EventoForm } from '@/types/eventoTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';

export function useEventos() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [carregando, setCarregando] = useState(true); // a lista
  const [loading, setLoading] = useState(false); // o salvamento

  useEffect(() => {
    eventoService
      .fetchEventos()
      .then(setEventos)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar a agenda de treinos.')))
      .finally(() => setCarregando(false));
  }, []);

  /** Cria, ou atualiza se receber um id. Devolve se deu certo. */
  const saveEvento = useCallback(async (dados: EventoForm, id?: string): Promise<boolean> => {
    setLoading(true);
    try {
      if (id) {
        const atualizado = await eventoService.updateEvento(id, dados);
        setEventos((prev) => prev.map((evento) => (evento.id === id ? atualizado : evento)));
        avisar.sucesso('Treino atualizado com sucesso!');
      } else {
        const criado = await eventoService.createEvento(dados);
        setEventos((prev) => [...prev, criado]);
        avisar.sucesso('Treino adicionado com sucesso!');
      }
      return true;
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível salvar o treino.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEvento = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir treino?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await eventoService.deleteEvento(id);
          setEventos((prev) => prev.filter((evento) => evento.id !== id));
          avisar.sucesso('Treino excluído com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível excluir o treino.'));
        }
      });
    },
    []
  );

  return { eventos, carregando, loading, saveEvento, deleteEvento };
}
