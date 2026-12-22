import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { rotuloSubdivisao } from '@/constants/atleta';
import { relatorioService } from '@/services/relatorioService';
import { AvaliacaoGeral } from '@/types/relatorioTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';

/** dd-MM-yyyy → yyyyMMdd, para ordenar como texto. */
const chaveData = (data: string) => data.split('-').reverse().join('');

export function useRelatoriosList() {
  const [evaluations, setEvaluations] = useState<AvaliacaoGeral[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');

  // Modal de detalhes: aberto quando há um id
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [details, setDetails] = useState<AvaliacaoGeral | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const loadEvaluations = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const data = await relatorioService.fetchAvaliacoes();
      setEvaluations(data.sort((a, b) => chaveData(b.dataAvaliacao).localeCompare(chaveData(a.dataAvaliacao))));
    } catch (err) {
      setError(mensagemDeErro(err, 'Não foi possível carregar a lista de avaliações.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEvaluations();
    }, [loadEvaluations])
  );

  const filteredEvaluations = useMemo(() => {
    const busca = searchText.toLowerCase().trim();
    if (!busca) return evaluations;
    return evaluations.filter(({ nomeAtleta, userName, subDivisao }) =>
      [nomeAtleta, userName, subDivisao, rotuloSubdivisao(subDivisao)].some((texto) => texto?.toLowerCase().includes(busca))
    );
  }, [evaluations, searchText]);

  const openDetailsModal = useCallback(async (id: string) => {
    setDetailsId(id);
    setDetails(null);
    setDetailsError(null);
    try {
      setDetails(await relatorioService.fetchAvaliacaoById(id));
    } catch (err) {
      setDetailsError(mensagemDeErro(err, 'Erro ao carregar os detalhes da avaliação.'));
    }
  }, []);

  const closeDetailsModal = useCallback(() => setDetailsId(null), []);

  const handleDeleteEvaluation = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir avaliação?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await relatorioService.deleteAvaliacao(id);
          setEvaluations((prev) => prev.filter((avaliacao) => avaliacao.id !== id));
          avisar.sucesso('Avaliação excluída com sucesso.');
        } catch (err) {
          avisar.erro(mensagemDeErro(err, 'Não foi possível excluir a avaliação.'));
        }
      });
    },
    []
  );

  return {
    filteredEvaluations,
    loading,
    refreshing,
    error,
    searchText,
    detailsId,
    details,
    detailsError,
    loadEvaluations,
    setSearchText,
    openDetailsModal,
    closeDetailsModal,
    handleDeleteEvaluation,
  };
}
