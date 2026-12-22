import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { DRIVER_NATIVO, semMovimento } from './Aparecer';
import { Texto } from './Texto';

const VARIANTES = {
  primario: { fundo: COLORS.azul, borda: COLORS.azul, texto: COLORS.branco },
  dourado: { fundo: COLORS.dourado, borda: COLORS.dourado, texto: COLORS.marinho },
  contorno: { fundo: COLORS.branco, borda: COLORS.bordaCampo, texto: COLORS.azul },
  suave: { fundo: COLORS.azulSuave, borda: COLORS.azulSuave, texto: COLORS.azul },
  perigo: { fundo: COLORS.perigo, borda: COLORS.perigo, texto: COLORS.branco },
} as const;

interface BotaoProps {
  titulo: string;
  onPress: () => void;
  icone?: IconDefinition;
  variante?: keyof typeof VARIANTES;
  carregando?: boolean;
  disabled?: boolean;
  pequeno?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Botao({ titulo, onPress, icone, variante = 'primario', carregando, disabled, pequeno, accessibilityLabel, style }: BotaoProps) {
  const escala = useRef(new Animated.Value(1)).current;
  const { fundo, borda, texto } = VARIANTES[variante];
  const parado = disabled || carregando;

  const animar = (toValue: number) =>
    !semMovimento() && Animated.spring(escala, { toValue, speed: 40, bounciness: 4, useNativeDriver: DRIVER_NATIVO }).start();

  return (
    <Animated.View style={[{ transform: [{ scale: escala }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animar(0.97)}
        onPressOut={() => animar(1)}
        disabled={parado}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? titulo}
        accessibilityState={{ disabled: !!parado, busy: !!carregando }}
        style={[styles.botao, pequeno && styles.pequeno, { backgroundColor: fundo, borderColor: borda }, disabled && styles.desligado]}
      >
        {carregando ? (
          <ActivityIndicator size="small" color={texto} />
        ) : (
          icone && <FontAwesomeIcon icon={icone} size={pequeno ? 14 : 16} color={texto} />
        )}
        <Texto style={[styles.titulo, pequeno && styles.tituloPequeno]} cor={texto} numberOfLines={1}>
          {titulo}
        </Texto>
      </Pressable>
    </Animated.View>
  );
}

interface BotaoIconeProps {
  icone: IconDefinition;
  /** Lido pelo leitor de tela. */
  rotulo: string;
  onPress: () => void;
  cor?: string;
  disabled?: boolean;
}

export function BotaoIcone({ icone, rotulo, onPress, cor = COLORS.azul, disabled }: BotaoIconeProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      style={({ pressed, hovered }: any) => [styles.icone, (pressed || hovered) && styles.iconeAtivo]}
    >
      <FontAwesomeIcon icon={icone} size={17} color={cor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  pequeno: { minHeight: 44, paddingHorizontal: 14, gap: 8 },
  desligado: { opacity: 0.5 },
  titulo: { fontFamily: FONTES.forte, fontSize: 16, flexShrink: 1 },
  tituloPequeno: { fontSize: 14 },
  icone: { width: 44, height: 44, borderRadius: BORDER_RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  iconeAtivo: { backgroundColor: COLORS.azulSuave },
});
