import { useEffect, useRef, useState } from 'react';
import { FlatList, Platform } from 'react-native';

/** Na web: setas percorrem a lista, Enter abre o item e Esc fecha o modal. */
export function useListaTeclado<T>(itens: T[], modalAberto: boolean, abrir: (item: T) => void, fechar: () => void, colunas = 1) {
  const flatListRef = useRef<FlatList<T>>(null);
  const [focusIndex, setFocusIndex] = useState(-1);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (modalAberto) {
        if (event.key === 'Escape') fechar();
        return;
      }
      const digitando = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '');
      if (digitando || itens.length === 0) return;

      if (event.key === 'Enter' && itens[focusIndex]) {
        event.preventDefault();
        abrir(itens[focusIndex]);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const passo = event.key === 'ArrowDown' ? colunas : -colunas;
        const index = focusIndex < 0 ? 0 : Math.min(Math.max(focusIndex + passo, 0), itens.length - 1);
        setFocusIndex(index);
        flatListRef.current?.scrollToIndex({ index: Math.floor(index / colunas), animated: true, viewPosition: 0.5 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [itens, modalAberto, focusIndex, abrir, fechar, colunas]);

  return { flatListRef, focusIndex, setFocusIndex };
}
