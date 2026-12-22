import { faArrowLeft, faChevronRight, faPen, faRobot, faTrashAlt, faUsers } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GraficoAtleta } from '@/components/desempenho/GraficoAtleta';
import { Tela } from '@/components/layout';
import { Aparecer, Botao, BotaoIcone, Busca, Campo, Cartao, Esqueleto, Iniciais, Janela, Texto, Vazio } from '@/components/ui';
import { rotuloPosicao, rotuloSubdivisao } from '@/constants/atleta';
import { COLORS } from '@/constants/theme';
import { useAnalisesIa } from '@/hooks/useAnalisesIa';
import { useAuth } from '@/hooks/useAuth';
import { useResponsive } from '@/hooks/useResponsive';
import { AnaliseIa } from '@/types/analiseTypes';

export default function AnaliseIaScreen() {
  const { isGestao } = useAuth();
  const { isDesktop } = useResponsive();
  const {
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
  } = useAnalisesIa();
  const [emEdicao, setEmEdicao] = useState<AnaliseIa | null>(null);
  const [texto, setTexto] = useState('');

  const salvar = () => {
    if (emEdicao) handleEditAnalise(emEdicao.id, texto);
    setEmEdicao(null);
  };

  const listaAtletas = (
    <View style={{ gap: 8 }}>
      <Busca placeholder="Pesquisar atleta..." value={searchText} onChangeText={handleSearchChange} />
      {loadingAtletas ? (
        <Esqueleto linhas={5} altura={68} />
      ) : filteredAtletas.length === 0 ? (
        <Cartao>
          <Vazio
            icone={faUsers}
            titulo={error ? 'Não deu para carregar' : 'Nenhum atleta encontrado'}
            texto={error ?? undefined}
            acao={{ titulo: 'Atualizar', onPress: fetchAtletas }}
          />
        </Cartao>
      ) : (
        filteredAtletas.map((atleta) => {
          const ativo = selectedAtleta?.id === atleta.id;
          return (
            <Pressable
              key={atleta.id}
              onPress={() => handleSelectAtleta(atleta)}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              accessibilityLabel={`Ver análises de ${atleta.nomeCompleto}`}
            >
              <Cartao style={[styles.atleta, ativo && { borderColor: COLORS.azul, backgroundColor: COLORS.azulSuave }]}>
                <Iniciais nome={atleta.nomeCompleto} tamanho={44} />
                <View style={{ flex: 1 }}>
                  <Texto variante="item" numberOfLines={1}>
                    {atleta.nomeCompleto}
                  </Texto>
                  <Texto variante="detalhe" numberOfLines={1}>
                    {rotuloSubdivisao(atleta.subDivisao)}, {rotuloPosicao(atleta.posicao)}
                  </Texto>
                </View>
                <FontAwesomeIcon icon={faChevronRight} size={14} color={COLORS.textoSuave} />
              </Cartao>
            </Pressable>
          );
        })
      )}
    </View>
  );

  const detalhe = selectedAtleta && (
    <Aparecer key={selectedAtleta.id} style={{ gap: 16 }}>
      <Texto variante="titulo" accessibilityRole="header">
        {selectedAtleta.nomeCompleto}
      </Texto>
      {loadingAnalises ? (
        <Esqueleto linhas={2} altura={160} />
      ) : analises.length === 0 ? (
        <Cartao>
          <Vazio icone={faRobot} titulo="Ainda sem análise" texto="A análise é criada sozinha alguns instantes depois de cada avaliação." />
        </Cartao>
      ) : (
        analises.map((analise) => (
          <Cartao key={analise.id} style={{ gap: 10 }}>
            <View style={styles.topoAnalise}>
              <View style={{ flex: 1 }}>
                <Texto variante="secao">Análise da IA</Texto>
                <Texto variante="detalhe">
                  {new Date(analise.dataAnalise).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </Texto>
              </View>
              {isGestao && (
                <BotaoIcone
                  icone={faPen}
                  rotulo="Editar análise"
                  onPress={() => {
                    setEmEdicao(analise);
                    setTexto(analise.respostaIA ?? '');
                  }}
                />
              )}
              <BotaoIcone icone={faTrashAlt} rotulo="Excluir análise" cor={COLORS.perigo} onPress={() => handleDeleteAnalise(analise.id)} />
            </View>
            {(analise.respostaIA ?? '')
              .split('\n')
              .map((paragrafo) => paragrafo.trim())
              .filter((paragrafo) => paragrafo && paragrafo !== '.')
              .map((paragrafo, i) => (
                <Texto key={i}>{paragrafo}</Texto>
              ))}
          </Cartao>
        ))
      )}
      <GraficoAtleta atletaId={selectedAtleta.id} />
    </Aparecer>
  );

  return (
    <Tela titulo="Análise IA" descricao="Escolha um atleta para ver a análise e as notas." scrollRef={scrollViewRef}>
      {isDesktop ? (
        <View style={styles.colunas}>
          <View style={{ flex: 2 }}>{listaAtletas}</View>
          <View style={{ flex: 3 }}>
            {detalhe ?? (
              <Cartao>
                <Vazio icone={faRobot} titulo="Escolha um atleta" texto="A análise e as notas dele aparecem aqui." />
              </Cartao>
            )}
          </View>
        </View>
      ) : selectedAtleta ? (
        <>
          <Botao
            titulo="Todos os atletas"
            icone={faArrowLeft}
            variante="suave"
            pequeno
            style={{ alignSelf: 'flex-start' }}
            onPress={() => handleSelectAtleta(selectedAtleta)}
          />
          {detalhe}
        </>
      ) : (
        listaAtletas
      )}

      <Janela
        visivel={emEdicao !== null}
        titulo="Editar análise"
        onFechar={() => setEmEdicao(null)}
        largura={760}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={() => setEmEdicao(null)} />
            <Botao titulo="Salvar" onPress={salvar} />
          </>
        }
      >
        <Campo label="Texto que o atleta vai ler" value={texto} onChangeText={setTexto} multiline numberOfLines={14} />
      </Janela>
    </Tela>
  );
}

const styles = StyleSheet.create({
  colunas: { flexDirection: 'row', gap: 28, alignItems: 'flex-start' },
  atleta: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  topoAnalise: { flexDirection: 'row', alignItems: 'center' },
});
