import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Texto } from '@/components/ui';
import { COLORS, FONTES } from '@/constants/theme';

/** Par conferido para daltonismo; as duas séries também têm formas diferentes. */
export const COR_NOTA = COLORS.azulVivo;
export const COR_MEDIA = '#C98A00';

const posicao = (nota: number) => `${Math.min(Math.max(nota / 5, 0), 1) * 100}%` as const;

interface BarraNotaProps {
  titulo: string;
  nota: number;
  /** Média histórica do atleta: traço sobre a barra. */
  media?: number;
}

export function BarraNota({ titulo, nota, media }: BarraNotaProps) {
  const texto = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return (
    <View
      accessible
      accessibilityLabel={`${titulo}: nota ${texto(nota)} de 5${media === undefined ? '' : `, média ${texto(media)}`}`}
      style={{ gap: 6 }}
    >
      <View style={styles.linha}>
        <Texto variante="rotulo" style={{ flex: 1 }}>
          {titulo}
        </Texto>
        {media !== undefined && <Texto variante="detalhe">média {texto(media)}</Texto>}
        <Texto style={styles.nota}>{texto(nota)}</Texto>
      </View>
      <View style={styles.trilho}>
        <View style={[styles.barra, { width: posicao(nota) }]} />
        {media !== undefined && <View style={[styles.media, { left: posicao(media) }]} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  nota: { fontFamily: FONTES.titulo, fontSize: 20, lineHeight: 22, minWidth: 26, textAlign: 'right' },
  trilho: { height: 8, borderRadius: 4, backgroundColor: COLORS.azulSuave },
  barra: { height: 8, borderTopRightRadius: 4, borderBottomRightRadius: 4, backgroundColor: COR_NOTA },
  media: {
    position: 'absolute',
    top: -4,
    width: 8,
    height: 16,
    marginLeft: -4,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: COLORS.branco,
    backgroundColor: COR_MEDIA,
  },
});
