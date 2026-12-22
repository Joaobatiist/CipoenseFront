import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { eventoService } from '@/services/eventoService';
import { presencaService } from '@/services/presencaService';
import { Evento } from '@/types/eventoTypes';
import { Aluno, PresencaData, ViewMode } from '@/types/presencaTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { hojeIso } from '@/utils/data';

export function useListaPresenca() {
  const [eventosDisponiveis, setEventosDisponiveis] = useState<Evento[]>([]);
  const [selectedEventoId, setSelectedEventoId] = useState<string | null>(null);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('registro');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      eventoService
        .fetchEventos()
        .then((data) => {
          const eventos = [...data].sort((a, b) => b.data.localeCompare(a.data));
          setEventosDisponiveis(eventos);
          // Mantém o treino escolhido se ele ainda existir; senão, o de hoje ou o último que já aconteceu
          const sugerido = eventos.find((e) => e.data <= hojeIso()) ?? eventos[eventos.length - 1];
          setSelectedEventoId((atual) => (eventos.some((e) => e.id === atual) ? atual : sugerido?.id ?? null));
          if (eventos.length === 0) setLoading(false);
        })
        .catch((error) => {
          avisar.erro(mensagemDeErro(error, 'Falha ao carregar a lista de eventos.'));
          setLoading(false);
        });
    }, [])
  );

  const fetchAlunosForEvent = useCallback(async (eventoId: string) => {
    setLoading(true);
    try {
      setAlunos(await presencaService.fetchAlunosForEvent(eventoId));
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Falha ao carregar a lista de presença do evento.'));
      setAlunos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Trocar de evento ou de aba descarta marcações não salvas
  useEffect(() => {
    if (selectedEventoId) fetchAlunosForEvent(selectedEventoId);
  }, [selectedEventoId, viewMode, fetchAlunosForEvent]);

  const handleStatusChange = useCallback((atletaId: string, presente: boolean) => {
    setAlunos((prev) => prev.map((aluno) => (aluno.atletaId === atletaId ? { ...aluno, presente } : aluno)));
  }, []);

  const marcarTodos = useCallback((presente: boolean) => {
    setAlunos((prev) => prev.map((aluno) => ({ ...aluno, presente })));
  }, []);

  const salvarPresenca = useCallback(async () => {
    if (!selectedEventoId) return;
    const presencas: PresencaData[] = alunos
      .filter((aluno) => aluno.presente !== null)
      .map((aluno) => ({ atletaId: aluno.atletaId, presente: aluno.presente!, eventoId: selectedEventoId }));

    if (presencas.length === 0) {
      avisar.atencao('Nenhuma presença foi marcada para salvar.');
      return;
    }
    setSaving(true);
    try {
      await presencaService.salvarPresenca(presencas);
      avisar.sucesso('Presenças salvas com sucesso!');
      await fetchAlunosForEvent(selectedEventoId);
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Falha ao salvar as presenças.'));
    } finally {
      setSaving(false);
    }
  }, [alunos, selectedEventoId, fetchAlunosForEvent]);

  return {
    alunos,
    eventosDisponiveis,
    selectedEventoId,
    viewMode,
    loading,
    saving,
    setViewMode,
    salvarPresenca,
    setSelectedEventoId,
    handleStatusChange,
    marcarTodos,
    fetchAlunosForEvent,
  };
}
