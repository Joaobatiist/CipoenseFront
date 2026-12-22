import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useRolagemTeclado } from '@/hooks/useRolagemTeclado';
import { Aparecer, DRIVER_NATIVO, semMovimento } from './Aparecer';

interface Rolando {
  posicao: Animated.Value;
  /** Altura da parte visível. */
  altura: number;
  /** Onde o corpo começa dentro da rolagem. */
  inicio: number;
}

const RolagemContext = createContext<Rolando | null>(null);

interface RolagemProps {
  children: React.ReactNode;
  scrollRef?: React.RefObject<ScrollView | null>;
  /** Rola junto, antes do corpo. */
  topo?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  corpoStyle?: StyleProp<ViewStyle>;
}

/** Área que rola, com uma barra no alto mostrando quanto já foi visto. */
export function Rolagem({ children, scrollRef, topo, style, corpoStyle }: RolagemProps) {
  const refInterna = useRef<ScrollView>(null);
  const ref = scrollRef ?? refInterna;
  const posicao = useRef(new Animated.Value(0)).current;
  const [altura, setAltura] = useState(0);
  const [total, setTotal] = useState(0);
  const [inicio, setInicio] = useState(0);
  useRolagemTeclado(ref);

  const aoRolar = useMemo(
    () => Animated.event([{ nativeEvent: { contentOffset: { y: posicao } } }], { useNativeDriver: DRIVER_NATIVO }),
    [posicao]
  );
  const contexto = useMemo(() => ({ posicao, altura, inicio }), [posicao, altura, inicio]);
  const resto = total - altura;

  return (
    <View style={style}>
      <Animated.ScrollView
        ref={ref}
        style={styles.rolagem}
        keyboardShouldPersistTaps="handled"
        onScroll={aoRolar}
        scrollEventThrottle={16}
        onLayout={(e) => setAltura(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setTotal(h)}
      >
        {topo}
        <View style={corpoStyle} onLayout={(e) => setInicio(e.nativeEvent.layout.y)}>
          <RolagemContext.Provider value={contexto}>{children}</RolagemContext.Provider>
        </View>
      </Animated.ScrollView>
      {altura > 0 && resto > 24 && (
        <Animated.View
          testID="progresso-rolagem"
          style={[
            styles.progresso,
            { pointerEvents: 'none', transform: [{ scaleX: posicao.interpolate({ inputRange: [0, resto], outputRange: [0, 1], extrapolate: 'clamp' }) }] },
          ]}
        />
      )}
    </View>
  );
}

interface SurgirProps {
  children: React.ReactNode;
  onPosicao?: (y: number) => void;
}

/** Filho direto de uma Rolagem que surge conforme entra na tela. */
export function Surgir({ children, onPosicao }: SurgirProps) {
  const rolagem = useContext(RolagemContext);
  const [y, setY] = useState<number | null>(null);

  let entrada = null;
  if (rolagem && rolagem.altura > 0 && y !== null && !semMovimento()) {
    const chegada = rolagem.inicio + y - rolagem.altura; // rolagem em que o topo da seção aparece
    const faixa = { inputRange: [chegada, chegada + 130], extrapolate: 'clamp' as const };
    entrada = {
      opacity: rolagem.posicao.interpolate({ ...faixa, outputRange: [0.1, 1] }),
      transform: [{ translateY: rolagem.posicao.interpolate({ ...faixa, outputRange: [44, 0] }) }],
    };
  }

  return (
    <View
      onLayout={(e) => {
        setY(e.nativeEvent.layout.y);
        onPosicao?.(e.nativeEvent.layout.y);
      }}
    >
      <Aparecer>
        <Animated.View style={entrada}>{children}</Animated.View>
      </Aparecer>
    </View>
  );
}

const styles = StyleSheet.create({
  rolagem: { flexGrow: 1, flexShrink: 1 },
  progresso: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: COLORS.azulVivo, transformOrigin: 'left' },
});
