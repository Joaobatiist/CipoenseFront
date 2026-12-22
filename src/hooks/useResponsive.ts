import { useSyncExternalStore } from 'react';
import { useWindowDimensions } from 'react-native';
import { BREAKPOINTS } from '@/constants/breakpoints';

const nuncaMuda = () => () => {};

/**
 * Tamanho da tela. Na web o HTML vem pronto sem saber a largura: a primeira renderização repete
 * esse HTML (largura 0) e a seguinte já usa a largura real.
 */
export function useResponsive() {
  const janela = useWindowDimensions();
  const hidratado = useSyncExternalStore(nuncaMuda, () => true, () => false);
  const { width, height } = hidratado ? janela : { width: 0, height: 0 };
  return {
    width,
    height,
    isCelular: width < BREAKPOINTS.tablet,
    isDesktop: width >= BREAKPOINTS.desktop,
  };
}
