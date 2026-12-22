import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { Busca } from './Campo';
import { Janela } from './Janela';
import { Texto } from './Texto';

export interface OpcaoSeletor {
  label: string;
  value: string;
  detalhe?: string;
}

interface SeletorProps {
  label: string;
  value: string | null;
  opcoes: OpcaoSeletor[];
  onChange: (value: string) => void;
  placeholder: string;
  obrigatorio?: boolean;
  erro?: string;
  disabled?: boolean;
}

export function Seletor({ label, value, opcoes, onChange, placeholder, obrigatorio, erro, disabled }: SeletorProps) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const escolhida = opcoes.find((opcao) => opcao.value === value);
  const visiveis = opcoes.filter((opcao) => opcao.label.toLowerCase().includes(busca.toLowerCase().trim()));

  const fechar = () => {
    setAberto(false);
    setBusca('');
  };

  return (
    <View style={{ gap: 6 }}>
      <Texto variante="rotulo">
        {label}
        {obrigatorio && <Texto variante="rotulo" cor={COLORS.perigo}> *</Texto>}
      </Texto>
      <Pressable
        onPress={() => setAberto(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${escolhida?.label ?? placeholder}`}
        style={[styles.caixa, !!erro && { borderColor: COLORS.perigo }, disabled && styles.bloqueado]}
      >
        <Texto style={{ flex: 1 }} cor={escolhida ? COLORS.texto : COLORS.textoSuave} numberOfLines={1}>
          {escolhida?.label ?? placeholder}
        </Texto>
        {!disabled && <FontAwesomeIcon icon={faChevronDown} size={14} color={COLORS.textoSuave} />}
      </Pressable>
      {!!erro && (
        <Texto variante="detalhe" cor={COLORS.perigo}>
          {erro}
        </Texto>
      )}

      <Janela visivel={aberto} titulo={label} onFechar={fechar} largura={460} fecharFora>
        {opcoes.length > 8 && <Busca value={busca} onChangeText={setBusca} placeholder="Buscar..." />}
        <View>
          {visiveis.map((opcao) => {
            const marcada = opcao.value === value;
            return (
              <Pressable
                key={opcao.value}
                onPress={() => {
                  onChange(opcao.value);
                  fechar();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: marcada }}
                style={({ pressed, hovered }: any) => [styles.opcao, (pressed || hovered || marcada) && styles.opcaoAtiva]}
              >
                <View style={{ flex: 1 }}>
                  <Texto style={marcada && { fontFamily: FONTES.forte }}>{opcao.label}</Texto>
                  {opcao.detalhe && <Texto variante="detalhe">{opcao.detalhe}</Texto>}
                </View>
                {marcada && <FontAwesomeIcon icon={faCheck} size={16} color={COLORS.azul} />}
              </Pressable>
            );
          })}
          {visiveis.length === 0 && <Texto variante="detalhe">Nenhuma opção encontrada.</Texto>}
        </View>
      </Janela>
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: {
    minHeight: 50,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.branco,
    borderWidth: 1,
    borderColor: COLORS.bordaCampo,
    borderRadius: BORDER_RADIUS.md,
  },
  bloqueado: { backgroundColor: COLORS.fundo, borderColor: COLORS.borda },
  opcao: {
    minHeight: 50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  opcaoAtiva: { backgroundColor: COLORS.azulSuave },
});
