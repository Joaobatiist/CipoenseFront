import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleProp, ViewStyle } from 'react-native';

export const DRIVER_NATIVO = Platform.OS !== 'web';

let reduzirMovimento = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((ativo) => {
    reduzirMovimento = ativo;
  })
  .catch(() => {});
/** Quem pediu menos movimento no aparelho não vê animações. */
export const semMovimento = () => reduzirMovimento;

interface AparecerProps {
  children: React.ReactNode;
  /** Posição na lista: cada item entra um pouco depois do anterior. */
  ordem?: number;
  style?: StyleProp<ViewStyle>;
}

/** Entrada suave: sobe alguns pixels enquanto aparece. */
export function Aparecer({ children, ordem = 0, style }: AparecerProps) {
  const valor = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (semMovimento()) {
      valor.setValue(1);
      return;
    }
    const animacao = Animated.timing(valor, {
      toValue: 1,
      duration: 320,
      delay: Math.min(ordem, 8) * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: DRIVER_NATIVO,
    });
    animacao.start();
    return () => animacao.stop();
  }, [valor, ordem]);

  const translateY = valor.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  return <Animated.View style={[{ opacity: valor, transform: [{ translateY }] }, style]}>{children}</Animated.View>;
}
