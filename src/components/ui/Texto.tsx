import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { COLORS, FONTES } from '@/constants/theme';

export type VarianteTexto = keyof typeof estilos;

interface TextoProps extends TextProps {
  variante?: VarianteTexto;
  cor?: string;
}

/** Todo texto do app passa por aqui: é o que mantém fonte e tamanhos iguais. */
export function Texto({ variante = 'corpo', cor, style, ...rest }: TextoProps) {
  return <Text maxFontSizeMultiplier={1.5} style={[estilos[variante], !!cor && { color: cor }, style]} {...rest} />;
}

const estilos = StyleSheet.create({
  destaque: { fontFamily: FONTES.titulo, fontSize: 40, lineHeight: 42, color: COLORS.texto },
  titulo: { fontFamily: FONTES.titulo, fontSize: 30, lineHeight: 34, color: COLORS.texto },
  secao: { fontFamily: FONTES.subtitulo, fontSize: 22, lineHeight: 26, color: COLORS.texto },
  item: { fontFamily: FONTES.forte, fontSize: 16, lineHeight: 22, color: COLORS.texto },
  corpo: { fontFamily: FONTES.corpo, fontSize: 16, lineHeight: 24, color: COLORS.texto },
  rotulo: { fontFamily: FONTES.media, fontSize: 14, lineHeight: 20, color: COLORS.texto },
  detalhe: { fontFamily: FONTES.corpo, fontSize: 14, lineHeight: 20, color: COLORS.textoSuave },
});
