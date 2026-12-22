/** Cores tiradas do escudo. Dourado nunca é cor de texto sobre branco: não dá leitura. */
export const COLORS = {
  marinho: '#081850',
  azul: '#183090',
  azulVivo: '#2A49C0',
  azulSuave: '#E8ECFA',
  dourado: '#E8C41C',
  douradoSuave: '#FCF5D3',
  douradoTexto: '#7A5C00',

  fundo: '#F3F5FA',
  branco: '#FFFFFF',
  borda: '#DCE1EE',
  bordaCampo: '#8790AC',

  texto: '#111A3A',
  textoSuave: '#56607F',
  textoNoEscuro: '#C6D0F2',

  sucesso: '#137A45',
  sucessoSuave: '#E2F4EA',
  perigo: '#BE2536',
  perigoSuave: '#FCE8EA',
} as const;

export const FONTES = {
  titulo: 'BarlowCondensed_700Bold',
  subtitulo: 'BarlowCondensed_600SemiBold',
  corpo: 'Barlow_400Regular',
  media: 'Barlow_500Medium',
  forte: 'Barlow_600SemiBold',
} as const;

export const SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const BORDER_RADIUS = { sm: 8, md: 12, lg: 18, round: 999 } as const;

/** Largura máxima do conteúdo em telas grandes. */
export const LARGURA_CONTEUDO = 1160;
