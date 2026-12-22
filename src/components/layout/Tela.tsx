import React from 'react';
import { FlatList, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aparecer, Esqueleto, Listras, Rolagem, Texto } from '@/components/ui';
import { COLORS, LARGURA_CONTEUDO } from '@/constants/theme';
import { useResponsive } from '@/hooks/useResponsive';

interface CabecalhoProps {
  titulo: string;
  descricao?: string;
  /** Botão principal da tela. */
  acao?: React.ReactNode;
}

function Cabecalho({ titulo, descricao, acao }: CabecalhoProps) {
  const { isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();

  if (isDesktop) {
    return (
      <View style={[styles.largura, styles.cabecalhoDesktop]}>
        <View style={{ flex: 1 }}>
          <Texto variante="destaque" accessibilityRole="header">
            {titulo}
          </Texto>
          {descricao && <Texto cor={COLORS.textoSuave}>{descricao}</Texto>}
        </View>
        {acao}
      </View>
    );
  }
  return (
    <View style={[styles.cabecalho, { paddingTop: insets.top + 14 }]}>
      <Listras />
      <Texto variante="titulo" cor={COLORS.branco} accessibilityRole="header">
        {titulo}
      </Texto>
      {descricao && (
        <Texto variante="detalhe" cor={COLORS.textoNoEscuro}>
          {descricao}
        </Texto>
      )}
    </View>
  );
}

interface TelaProps extends CabecalhoProps {
  children: React.ReactNode;
  scrollRef?: React.RefObject<ScrollView | null>;
  /** Fica preso embaixo enquanto o conteúdo rola. */
  rodape?: React.ReactNode;
}

/** Tela comum: cabeçalho e conteúdo que rola. */
export function Tela({ children, scrollRef, rodape, ...cabecalho }: TelaProps) {
  const { isDesktop } = useResponsive();
  return (
    <KeyboardAvoidingView style={styles.tela} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      {!isDesktop && <Cabecalho {...cabecalho} />}
      <Rolagem
        scrollRef={scrollRef}
        style={{ flex: 1 }}
        topo={isDesktop && <Cabecalho {...cabecalho} />}
        corpoStyle={[styles.largura, styles.corpo]}
      >
        {!isDesktop && cabecalho.acao}
        {children}
      </Rolagem>
      {rodape && (
        <View style={styles.rodape}>
          <View style={[styles.largura, styles.conteudoRodape]}>{rodape}</View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

interface TelaListaProps<T> extends CabecalhoProps {
  dados: T[];
  chave: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactElement;
  carregando: boolean;
  onAtualizar: () => void;
  vazio: React.ReactElement;
  /** Busca e filtros, acima da lista. */
  topo?: React.ReactElement;
  listRef?: React.RefObject<FlatList<T> | null>;
}

/** Tela de lista: uma coluna no celular, duas quando há espaço. */
export function TelaLista<T>({ dados, chave, renderItem, carregando, onAtualizar, vazio, topo, listRef, ...cabecalho }: TelaListaProps<T>) {
  const { isDesktop, isCelular } = useResponsive();
  const colunas = isCelular ? 1 : 2;

  return (
    <View style={styles.tela}>
      {!isDesktop && <Cabecalho {...cabecalho} />}
      <FlatList
        ref={listRef}
        key={colunas} // o FlatList não troca de número de colunas sem remontar
        numColumns={colunas}
        data={dados}
        keyExtractor={chave}
        renderItem={({ item, index }) => (
          <Aparecer ordem={index} style={[styles.celula, colunas === 2 && styles.celulaGrade]}>
            {renderItem(item, index)}
          </Aparecer>
        )}
        ListHeaderComponent={
          <View>
            {isDesktop && <Cabecalho {...cabecalho} />}
            <View style={styles.topo}>
              {!isDesktop && cabecalho.acao}
              {topo}
            </View>
          </View>
        }
        ListEmptyComponent={<View style={{ padding: 16 }}>{carregando ? <Esqueleto linhas={4} altura={112} /> : vazio}</View>}
        refreshControl={
          <RefreshControl refreshing={carregando && dados.length > 0} onRefresh={onAtualizar} tintColor={COLORS.azul} colors={[COLORS.azul]} />
        }
        contentContainerStyle={[styles.largura, { paddingBottom: 32 }]}
        columnWrapperStyle={colunas === 2 ? { paddingHorizontal: 10 } : undefined}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={15}
        onScrollToIndexFailed={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COLORS.fundo },
  largura: { width: '100%', maxWidth: LARGURA_CONTEUDO, alignSelf: 'center' },
  cabecalho: {
    backgroundColor: COLORS.marinho,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.dourado,
    overflow: 'hidden',
  },
  cabecalhoDesktop: { flexDirection: 'row', alignItems: 'center', gap: 24, paddingHorizontal: 16, paddingTop: 32, paddingBottom: 12 },
  corpo: { padding: 16, gap: 16, paddingBottom: 32 },
  topo: { padding: 16, paddingBottom: 8, gap: 12 },
  celula: { flex: 1, paddingHorizontal: 16, paddingVertical: 6 },
  celulaGrade: { maxWidth: '50%', paddingHorizontal: 6 },
  rodape: { backgroundColor: COLORS.branco, borderTopWidth: 1, borderTopColor: COLORS.borda },
  conteudoRodape: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 12 },
});
