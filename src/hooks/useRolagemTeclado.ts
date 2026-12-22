import { RefObject, useEffect } from 'react';
import { Platform, ScrollView } from 'react-native';

const PASSOS: Record<string, number> = { ArrowDown: 100, ArrowUp: -100, PageDown: 400, PageUp: -400 };

/** Na web: setas, Page Up/Down, Home e End rolam a tela ou a janela da frente, menos quando se está digitando. */
export function useRolagemTeclado(scrollViewRef: RefObject<ScrollView | null>) {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const scrollView = scrollViewRef.current;
      const digitando = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '');
      if (!scrollView || digitando) return;
      const area = scrollView.getScrollableNode() as HTMLElement;
      const janelas = document.querySelectorAll('[aria-modal="true"]');
      if (area.closest('[aria-modal="true"]') !== (janelas[janelas.length - 1] ?? null)) return;

      if (event.key === 'End') {
        scrollView.scrollToEnd({ animated: true });
      } else if (event.key === 'Home') {
        scrollView.scrollTo({ y: 0, animated: true });
      } else if (PASSOS[event.key]) {
        scrollView.scrollTo({ y: Math.max(0, area.scrollTop + PASSOS[event.key]), animated: true });
      } else {
        return;
      }
      event.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scrollViewRef]);
}
