import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { analiseService } from '@/services/analiseService';
import { atletaService } from '@/services/atletaService';
import { AnaliseIa } from '@/types/analiseTypes';
import { AtletaResumo } from '@/types/atletaTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';

export function useAnalisesIa() {
  const scrollViewRef = useRef<ScrollView>(null);
  const [atletas, setAtletas] = useState<AtletaResumo[]>([]);
  const [selectedAtleta, setSelectedAtleta] = useState<AtletaResumo | null>(null);
  const [analises, setAnalises] = useState<AnaliseIa[]>([]);
  const [searchText, setSearchText] = useState('');
  const [loadingAtletas, setLoadingAtletas] = useState(true);
  const [loadingAnalises, setLoadingAnalises] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredAtletas = useMemo(() => {
    const busca = searchText.toLowerCase().trim();
    return atletas.filter((atleta) => atleta.nomeCompleto.toLowerCase().includes(busca));
  }, [atletas, searchText]);

  const fetchAtletas = useCallback(async () => {
    setLoadingAtletas(true);
    setError(null);
    try {
      setAtletas(await atletaService.fetchResumo());
    } catch (err) {
      setError(mensagemDeErro(err, 'Não foi possível carregar os atletas.'));
    } finally {
      setLoadingAtletas(false);
    }
  }, []);

  useEffect(() => {
    fetchAtletas();
  }, [fetchAtletas]);

  // Recarrega ao trocar de atleta; a resposta do atleta anterior é descartada.
  const emailSelecionado = selectedAtleta?.email;
  useEffect(() => {
    setAnalises([]);
    if (!emailSelecionado) return;
    let ativo = true;
    setLoadingAnalises(true);
    analiseService
      .fetchAnalises(emailSelecionado)
      .then((data) => ativo && setAnalises(data))
      .catch((err) => ativo && avisar.erro(mensagemDeErro(err, 'Não foi possível carregar as análises.')))
      .finally(() => ativo && setLoadingAnalises(false));
    return () => {
      ativo = false;
    };
  }, [emailSelecionado]);

  /** Clicar no atleta já selecionado desmarca. */
  const handleSelectAtleta = useCallback((atleta: AtletaResumo) => {
    setSelectedAtleta((atual) => (atual?.id === atleta.id ? null : atleta));
  }, []);

  const handleSearchChange = useCallback((texto: string) => {
    setSearchText(texto);
    const busca = texto.toLowerCase().trim();
    setSelectedAtleta((atual) => (atual?.nomeCompleto.toLowerCase().includes(busca) ? atual : null));
  }, []);

  const handleDeleteAnalise = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir análise?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await analiseService.deleteAnalise(id);
          setAnalises((prev) => prev.filter((analise) => analise.id !== id));
          avisar.sucesso('Análise excluída com sucesso!');
        } catch (err) {
          avisar.erro(mensagemDeErro(err, 'Não foi possível excluir a análise.'));
        }
      });
    },
    []
  );

  const handleEditAnalise = useCallback(async (id: string, respostaIA: string) => {
    try {
      const atualizada = await analiseService.updateAnalise(id, respostaIA);
      setAnalises((prev) => prev.map((analise) => (analise.id === id ? atualizada : analise)));
      avisar.sucesso('Análise atualizada com sucesso!');
    } catch (err) {
      avisar.erro(mensagemDeErro(err, 'Não foi possível atualizar a análise.'));
    }
  }, []);

  return {
    scrollViewRef,
    filteredAtletas,
    analises,
    loadingAtletas,
    loadingAnalises,
    error,
    selectedAtleta,
    searchText,
    handleSearchChange,
    handleSelectAtleta,
    handleDeleteAnalise,
    handleEditAnalise,
    fetchAtletas,
  };
}
