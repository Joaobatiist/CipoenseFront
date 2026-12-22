import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { atletaService } from '@/services/atletaService';
import { relatorioService } from '@/services/relatorioService';
import { AtletaResumo } from '@/types/atletaTypes';
import { AvaliacaoGeralForm } from '@/types/relatorioTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { hojeIso, paraDataBr, paraDataIso } from '@/utils/data';
import { useAuth } from './useAuth';

type Desempenho = AvaliacaoGeralForm['relatorioDesempenho'];
type Tatico = AvaliacaoGeralForm['relatorioTaticoPsicologico'];

const DESEMPENHO_INICIAL: Desempenho = {
  controle: 3, recepcao: 3, dribles: 3, passe: 3, tiro: 3, cruzamento: 3, giro: 3,
  manuseioDeBola: 3, forcaChute: 3, gerenciamentoDeGols: 3, jogoOfensivo: 3, jogoDefensivo: 3,
};
const TATICO_INICIAL: Tatico = {
  esportividade: 3, disciplina: 3, foco: 3, confianca: 3, tomadaDecisoes: 3,
  compromisso: 3, lideranca: 3, trabalhoEmEquipe: 3, atributosFisicos: 3, atuarSobPressao: 3,
};
const textosIniciais = () => ({
  periodoTreino: '',
  dataAvaliacao: paraDataBr(hojeIso()) ?? '',
  feedbackTreinador: '',
  feedbackAvaliador: '',
  pontosFortes: '',
  pontosFracos: '',
  areasAprimoramento: '',
  metasObjetivos: '',
});

export type TextosAvaliacao = ReturnType<typeof textosIniciais>;

export function useRelatorioForm() {
  const { userName: nomeAvaliador } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);
  const [atletas, setAtletas] = useState<AtletaResumo[]>([]);
  const [subdivisao, setSubdivisao] = useState<string | null>(null);
  const [atletaId, setAtletaId] = useState<string | null>(null);
  const [desempenho, setDesempenho] = useState(DESEMPENHO_INICIAL);
  const [tatico, setTatico] = useState(TATICO_INICIAL);
  const [textos, setTextos] = useState(textosIniciais);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    atletaService
      .fetchResumo()
      .then(setAtletas)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os atletas.')));
  }, []);

  const atletasFiltrados = useMemo(
    () => atletas.filter((atleta) => !subdivisao || atleta.subDivisao === subdivisao),
    [atletas, subdivisao]
  );

  /** Trocar a categoria tira o atleta que não é dela. */
  const filtrarSubdivisao = (valor: string | null) => {
    setSubdivisao(valor);
    if (valor && atletas.find((atleta) => atleta.id === atletaId)?.subDivisao !== valor) setAtletaId(null);
  };

  const salvar = async () => {
    if (!atletaId) {
      avisar.atencao('Selecione o atleta.');
      return;
    }
    const dataAvaliacao = paraDataIso(textos.dataAvaliacao);
    if (!dataAvaliacao) {
      avisar.atencao('Informe a data da avaliação no formato DD/MM/AAAA.');
      return;
    }
    setSalvando(true);
    try {
      await relatorioService.createAvaliacao({
        ...textos,
        atletaId,
        userName: nomeAvaliador,
        dataAvaliacao,
        relatorioDesempenho: desempenho,
        relatorioTaticoPsicologico: tatico,
      });
      avisar.sucesso('Avaliação salva! A análise da IA fica pronta em alguns instantes.');
      setAtletaId(null);
      setSubdivisao(null);
      setDesempenho(DESEMPENHO_INICIAL);
      setTatico(TATICO_INICIAL);
      setTextos(textosIniciais());
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível salvar a avaliação.'));
    } finally {
      setSalvando(false);
    }
  };

  return {
    scrollViewRef,
    nomeAvaliador,
    atletasFiltrados,
    atleta: atletas.find((item) => item.id === atletaId) ?? null,
    setAtletaId,
    subdivisao,
    filtrarSubdivisao,
    desempenho,
    setDesempenho,
    tatico,
    setTatico,
    textos,
    setTextos,
    salvando,
    salvar,
  };
}
