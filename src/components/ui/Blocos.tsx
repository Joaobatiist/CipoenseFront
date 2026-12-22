import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { useResponsive } from '@/hooks/useResponsive';
import { DRIVER_NATIVO, semMovimento } from './Aparecer';
import { Botao } from './Botao';
import { Texto } from './Texto';

/** Caixa branca padrão. */
export function Cartao({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cartao, style]}>{children}</View>;
}

/** Cartão de formulário ou ficha com título. */
export function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: React.ReactNode }) {
  return (
    <Cartao style={{ gap: 18 }}>
      <View>
        <Texto variante="secao" accessibilityRole="header">
          {titulo}
        </Texto>
        {descricao && <Texto variante="detalhe">{descricao}</Texto>}
      </View>
      {children}
    </Cartao>
  );
}

/** Campos lado a lado quando há espaço; um embaixo do outro no celular. */
export function Grade({ children }: { children: React.ReactNode }) {
  const { isCelular } = useResponsive();
  return (
    <View style={styles.grade}>
      {React.Children.toArray(children).map((filho, i) => (
        <View key={i} style={{ width: isCelular ? '100%' : '50%', paddingHorizontal: 8 }}>
          {filho}
        </View>
      ))}
    </View>
  );
}

const TONS = {
  azul: { fundo: COLORS.azulSuave, texto: COLORS.azul },
  dourado: { fundo: COLORS.douradoSuave, texto: COLORS.douradoTexto },
  sucesso: { fundo: COLORS.sucessoSuave, texto: COLORS.sucesso },
  perigo: { fundo: COLORS.perigoSuave, texto: COLORS.perigo },
};

export function Selo({ texto, tom = 'azul', icone }: { texto: string; tom?: keyof typeof TONS; icone?: IconDefinition }) {
  return (
    <View style={[styles.selo, { backgroundColor: TONS[tom].fundo }]}>
      {icone && <FontAwesomeIcon icon={icone} size={12} color={TONS[tom].texto} />}
      <Texto style={styles.textoSelo} cor={TONS[tom].texto} numberOfLines={1}>
        {texto}
      </Texto>
    </View>
  );
}

/** Ícone seguido de uma informação curta. */
export function Info({ icone, children, cor = COLORS.textoSuave }: { icone: IconDefinition; children: React.ReactNode; cor?: string }) {
  return (
    <View style={styles.info}>
      <FontAwesomeIcon icon={icone} size={13} color={cor} />
      <Texto variante="detalhe" cor={cor} style={{ flexShrink: 1 }}>
        {children}
      </Texto>
    </View>
  );
}

export function Iniciais({ nome, tamanho = 48 }: { nome: string; tamanho?: number }) {
  const partes = nome.trim().split(/\s+/);
  const letras = (partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '');
  return (
    <View style={[styles.iniciais, { width: tamanho, height: tamanho }]}>
      <Texto style={{ fontFamily: FONTES.titulo, fontSize: tamanho * 0.42, lineHeight: tamanho * 0.52 }} cor={COLORS.azul}>
        {letras.toUpperCase()}
      </Texto>
    </View>
  );
}

interface VazioProps {
  icone: IconDefinition;
  titulo: string;
  texto?: string;
  acao?: { titulo: string; onPress: () => void };
}

export function Vazio({ icone, titulo, texto, acao }: VazioProps) {
  return (
    <View style={styles.vazio}>
      <View style={styles.vazioIcone}>
        <FontAwesomeIcon icon={icone} size={24} color={COLORS.azul} />
      </View>
      <Texto variante="secao" style={{ textAlign: 'center' }}>
        {titulo}
      </Texto>
      {texto && (
        <Texto variante="detalhe" style={{ textAlign: 'center', maxWidth: 360 }}>
          {texto}
        </Texto>
      )}
      {acao && <Botao titulo={acao.titulo} onPress={acao.onPress} variante="suave" pequeno style={{ marginTop: 8 }} />}
    </View>
  );
}

/** Blocos pulsando no lugar do conteúdo que está carregando. */
export function Esqueleto({ linhas = 3, altura = 92 }: { linhas?: number; altura?: number }) {
  const pulso = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (semMovimento()) return;
    const passo = (toValue: number) => Animated.timing(pulso, { toValue, duration: 700, useNativeDriver: DRIVER_NATIVO });
    const animacao = Animated.loop(Animated.sequence([passo(0.45), passo(1)]));
    animacao.start();
    return () => animacao.stop();
  }, [pulso]);
  return (
    <View style={{ gap: 12 }} accessibilityLabel="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <Animated.View key={i} style={{ height: altura, borderRadius: BORDER_RADIUS.lg, backgroundColor: COLORS.borda, opacity: pulso }} />
      ))}
    </View>
  );
}

interface SegmentosProps<T extends string> {
  opcoes: { valor: T; titulo: string }[];
  valor: T;
  onChange: (valor: T) => void;
}

export function Segmentos<T extends string>({ opcoes, valor, onChange }: SegmentosProps<T>) {
  return (
    <View style={styles.segmentos} accessibilityRole="tablist">
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === valor;
        return (
          <Pressable
            key={opcao.valor}
            onPress={() => onChange(opcao.valor)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            style={[styles.segmento, ativo && styles.segmentoAtivo]}
          >
            <Texto variante="rotulo" style={{ fontFamily: FONTES.forte }} cor={ativo ? COLORS.azul : COLORS.textoSuave}>
              {opcao.titulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Faixas diagonais do uniforme, para fundos azuis. */
export function Listras() {
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.listra, { right: 24 + i * 62, opacity: 0.16 - i * 0.045 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    backgroundColor: COLORS.branco,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borda,
    padding: 18,
  },
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8, rowGap: 18 },
  selo: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.round,
  },
  textoSelo: { fontFamily: FONTES.forte, fontSize: 13, lineHeight: 18 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iniciais: { borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.azulSuave, alignItems: 'center', justifyContent: 'center' },
  vazio: { alignItems: 'center', gap: 6, paddingVertical: 40, paddingHorizontal: 20 },
  vazioIcone: {
    width: 60,
    height: 60,
    marginBottom: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.azulSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentos: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: BORDER_RADIUS.md, backgroundColor: '#E2E7F3' },
  segmento: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: BORDER_RADIUS.sm },
  segmentoAtivo: { backgroundColor: COLORS.branco },
  listra: { position: 'absolute', top: -80, bottom: -80, width: 34, backgroundColor: COLORS.dourado, transform: [{ rotate: '18deg' }] },
});
