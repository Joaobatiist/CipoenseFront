import { faEye, faEyeSlash, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useState } from 'react';
import { Platform, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { TextInputMask, TextInputMaskOptionProp, TextInputMaskTypeProp } from 'react-native-masked-text';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { BotaoIcone } from './Botao';
import { Texto } from './Texto';

type Mascara = 'cpf' | 'telefone' | 'data' | 'hora' | 'intervalo';

const MASCARAS: Record<Mascara, { type: TextInputMaskTypeProp; options?: TextInputMaskOptionProp }> = {
  cpf: { type: 'cpf' },
  telefone: { type: 'cel-phone', options: { maskType: 'BRL', withDDD: true, dddMask: '(99) ' } },
  data: { type: 'datetime', options: { format: 'DD/MM/YYYY' } },
  hora: { type: 'datetime', options: { format: 'HH:MM' } },
  intervalo: { type: 'datetime', options: { format: 'HH:MM-HH:MM' } },
};

interface CampoProps extends Omit<TextInputProps, 'style'> {
  label: string;
  mascara?: Mascara;
  obrigatorio?: boolean;
  erro?: string;
}

export function Campo({ label, mascara, obrigatorio, erro, secureTextEntry, multiline, editable = true, ...rest }: CampoProps) {
  const [focado, setFocado] = useState(false);
  const [senhaVisivel, setSenhaVisivel] = useState(false);

  const props: TextInputProps = {
    placeholderTextColor: COLORS.textoSuave,
    accessibilityLabel: label,
    editable,
    multiline,
    secureTextEntry: secureTextEntry && !senhaVisivel,
    ...(mascara && { keyboardType: 'numeric' as const }),
    ...rest,
    onFocus: (e) => {
      setFocado(true);
      rest.onFocus?.(e);
    },
    onBlur: (e) => {
      setFocado(false);
      rest.onBlur?.(e);
    },
    style: [styles.input, multiline && styles.multilinha],
  };

  return (
    <View style={styles.campo}>
      <Texto variante="rotulo">
        {label}
        {obrigatorio && <Texto variante="rotulo" cor={COLORS.perigo}> *</Texto>}
      </Texto>
      <View style={[styles.caixa, focado && styles.focado, !!erro && styles.comErro, !editable && styles.bloqueado]}>
        {mascara ? <TextInputMask {...MASCARAS[mascara]} {...(props as object)} /> : <TextInput {...props} />}
        {secureTextEntry && (
          <BotaoIcone
            icone={senhaVisivel ? faEyeSlash : faEye}
            rotulo={senhaVisivel ? 'Esconder senha' : 'Mostrar senha'}
            cor={COLORS.textoSuave}
            onPress={() => setSenhaVisivel(!senhaVisivel)}
          />
        )}
      </View>
      {!!erro && (
        <Texto variante="detalhe" cor={COLORS.perigo} accessibilityLiveRegion="polite">
          {erro}
        </Texto>
      )}
    </View>
  );
}

interface BuscaProps {
  value: string;
  onChangeText: (texto: string) => void;
  placeholder: string;
}

export function Busca(props: BuscaProps) {
  const [focado, setFocado] = useState(false);
  return (
    <View style={[styles.caixa, styles.busca, focado && styles.focado]}>
      <FontAwesomeIcon icon={faSearch} size={16} color={COLORS.textoSuave} />
      <TextInput
        {...props}
        style={styles.input}
        placeholderTextColor={COLORS.textoSuave}
        accessibilityLabel={props.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  campo: { gap: 6 },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    backgroundColor: COLORS.branco,
    borderWidth: 1,
    borderColor: COLORS.bordaCampo,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  busca: { paddingLeft: 16 },
  focado: { borderColor: COLORS.azulVivo, boxShadow: `0 0 0 3px ${COLORS.azulSuave}` },
  comErro: { borderColor: COLORS.perigo },
  bloqueado: { backgroundColor: COLORS.fundo, borderColor: COLORS.borda },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 14,
    fontFamily: FONTES.corpo,
    fontSize: 16, // menor que isso, o iPhone dá zoom ao focar
    color: COLORS.texto,
    ...(Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)),
  },
  multilinha: { minHeight: 104, paddingVertical: 12, textAlignVertical: 'top' },
});
