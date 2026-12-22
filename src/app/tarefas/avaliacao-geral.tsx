import { faChartLine, faDownload, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BarraNota } from '@/components/desempenho/BarraNota';
import { TelaLista } from '@/components/layout';
import { Botao, BotaoIcone, Busca, Cartao, Esqueleto, Grade, Iniciais, Janela, Selo, Texto, Vazio } from '@/components/ui';
import { rotuloPosicao, rotuloSubdivisao } from '@/constants/atleta';
import { ATRIBUTOS_TATICOS, ATRIBUTOS_TECNICOS } from '@/constants/avaliacao';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useRelatoriosList } from '@/hooks/useRelatoriosList';
import { AvaliacaoGeral } from '@/types/relatorioTypes';
import { salvarArquivo } from '@/utils/arquivo';
import { hojeIso } from '@/utils/data';

/** dd-MM-yyyy → dd/MM/yyyy */
const formatarData = (data: string) => data.replace(/-/g, '/');

const paraCsv = (avaliacao: AvaliacaoGeral) => {
  const notas = (prefixo: string, relatorio: object | null) =>
    Object.entries(relatorio ?? {})
      .filter(([campo]) => campo !== 'id')
      .map(([campo, nota]) => [`${prefixo}.${campo}`, nota]);

  return [
    ['id', avaliacao.id],
    ['Atleta', avaliacao.nomeAtleta],
    ['Avaliador', avaliacao.userName],
    ['DataAvaliacao', avaliacao.dataAvaliacao],
    ['PeriodoTreino', avaliacao.periodoTreino],
    ['SubDivisao', avaliacao.subDivisao],
    ['Posicao', avaliacao.posicao],
    ...notas('desempenho', avaliacao.relatorioDesempenho),
    ...notas('tatico', avaliacao.relatorioTaticoPsicologico),
    ['FeedbackTreinador', avaliacao.feedbackTreinador],
    ['FeedbackAvaliador', avaliacao.feedbackAvaliador],
    ['PontosFortes', avaliacao.pontosFortes],
    ['PontosFracos', avaliacao.pontosFracos],
    ['AreasAprimoramento', avaliacao.areasAprimoramento],
    ['MetasObjetivos', avaliacao.metasObjetivos],
  ]
    .map((linha) => linha.map((valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
};

// O BOM no início faz o Excel abrir os acentos corretamente
const salvarCsv = (csv: string, nome: string) =>
  salvarArquivo(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }), nome);

export default function AvaliacaoGeralScreen() {
  const { isGestao } = useAuth();
  const {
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
  } = useRelatoriosList();

  const exportarTodas = () => {
    const partes = filteredEvaluations.map((avaliacao) => `--- Avaliacao ID: ${avaliacao.id} ---\n${paraCsv(avaliacao)}\n`);
    salvarCsv(partes.join('\n'), `avaliacoes_export_${hojeIso()}.csv`);
  };

  const renderAvaliacao = (item: AvaliacaoGeral) => (
    <Pressable onPress={() => openDetailsModal(item.id)} accessibilityLabel={`Ver detalhes da avaliação de ${item.nomeAtleta}`}>
      <Cartao style={styles.cartao}>
        <Iniciais nome={item.nomeAtleta} />
        <View style={{ flex: 1, gap: 6 }}>
          <View>
            <Texto variante="item" numberOfLines={1}>
              {item.nomeAtleta}
            </Texto>
            <Texto variante="detalhe">
              {formatarData(item.dataAvaliacao)}, por {item.userName}
            </Texto>
          </View>
          {item.subDivisao && <Selo texto={rotuloSubdivisao(item.subDivisao)} />}
        </View>
        <View>
          <BotaoIcone
            icone={faDownload}
            rotulo={`Exportar avaliação de ${item.nomeAtleta} como CSV`}
            onPress={() => salvarCsv(paraCsv(item), `avaliacao_${item.id}.csv`)}
          />
          {isGestao && (
            <BotaoIcone
              icone={faTrashAlt}
              rotulo={`Excluir avaliação de ${item.nomeAtleta}`}
              cor={COLORS.perigo}
              onPress={() => handleDeleteEvaluation(item.id)}
            />
          )}
        </View>
      </Cartao>
    </Pressable>
  );

  const textos = details && [
    ['Pontos fortes', details.pontosFortes],
    ['Pontos fracos', details.pontosFracos],
    ['Áreas de aprimoramento', details.areasAprimoramento],
    ['Metas e objetivos', details.metasObjetivos],
    ['Feedback do treinador', details.feedbackTreinador],
    ['Feedback do avaliador', details.feedbackAvaliador],
  ];

  return (
    <>
      <TelaLista
        titulo="Relatórios de avaliação"
        descricao="Toque em uma avaliação para ver as notas."
        acao={
          filteredEvaluations.length > 0 ? (
            <Botao titulo="Exportar todas (CSV)" icone={faDownload} variante="contorno" onPress={exportarTodas} />
          ) : undefined
        }
        topo={<Busca placeholder="Pesquisar por atleta, avaliador ou subdivisão..." value={searchText} onChangeText={setSearchText} />}
        dados={error ? [] : filteredEvaluations}
        chave={(item) => item.id}
        renderItem={renderAvaliacao}
        carregando={loading || refreshing}
        onAtualizar={loadEvaluations}
        vazio={
          error ? (
            <Vazio icone={faChartLine} titulo="Não deu para carregar" texto={error} acao={{ titulo: 'Tentar de novo', onPress: loadEvaluations }} />
          ) : (
            <Vazio icone={faChartLine} titulo="Nenhuma avaliação encontrada" />
          )
        }
      />

      <Janela visivel={detailsId !== null} titulo={details?.nomeAtleta ?? 'Avaliação'} onFechar={closeDetailsModal} largura={760} fecharFora>
        {detailsError ? (
          <Vazio
            icone={faChartLine}
            titulo="Não deu para carregar"
            texto={detailsError}
            acao={{ titulo: 'Tentar de novo', onPress: () => openDetailsModal(detailsId!) }}
          />
        ) : !details || !textos ? (
          <Esqueleto />
        ) : (
          <>
            <View style={{ gap: 8 }}>
              <Texto variante="detalhe">
                Avaliação de {formatarData(details.dataAvaliacao)}, por {details.userName}
                {details.periodoTreino ? `. Período: ${details.periodoTreino}` : ''}
              </Texto>
              <View style={styles.selos}>
                {details.subDivisao && <Selo texto={rotuloSubdivisao(details.subDivisao)} />}
                {details.posicao && <Selo texto={rotuloPosicao(details.posicao)} tom="dourado" />}
              </View>
            </View>
            {details.relatorioDesempenho && (
              <Notas titulo="Técnica" atributos={ATRIBUTOS_TECNICOS} notas={details.relatorioDesempenho} />
            )}
            {details.relatorioTaticoPsicologico && (
              <Notas titulo="Tática, psicológica e física" atributos={ATRIBUTOS_TATICOS} notas={details.relatorioTaticoPsicologico} />
            )}
            <Texto variante="secao">Observações</Texto>
            {textos.map(([titulo, texto]) => (
              <View key={titulo}>
                <Texto variante="detalhe">{titulo}</Texto>
                <Texto>{texto || 'Não informado'}</Texto>
              </View>
            ))}
          </>
        )}
      </Janela>
    </>
  );
}

function Notas<K extends string>({ titulo, atributos, notas }: { titulo: string; atributos: Record<K, string>; notas: Record<NoInfer<K>, number> }) {
  return (
    <>
      <Texto variante="secao">{titulo}</Texto>
      <Grade>
        {(Object.keys(atributos) as K[]).map((atributo) => (
          <BarraNota key={atributo} titulo={atributos[atributo]} nota={notas[atributo]} />
        ))}
      </Grade>
    </>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', gap: 14, paddingRight: 8 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
