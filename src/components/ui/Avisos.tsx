import { faCheckCircle, faExclamationTriangle, faInfoCircle, faTimes, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useSyncExternalStore } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { estadoAvisos, fecharAviso, fecharConfirmacao } from '@/utils/aviso';
import { Aparecer } from './Aparecer';
import { Botao, BotaoIcone } from './Botao';
import { Janela } from './Janela';
import { Texto } from './Texto';

const TIPOS = {
  sucesso: { icone: faCheckCircle, cor: '#5FD39A' },
  erro: { icone: faTimesCircle, cor: '#FF8E9A' },
  atencao: { icone: faExclamationTriangle, cor: COLORS.dourado },
  info: { icone: faInfoCircle, cor: '#9DB2FF' },
};

const useAvisos = () => useSyncExternalStore(estadoAvisos.assinar, estadoAvisos.ler, estadoAvisos.lerNoServidor);

/** Mensagens rápidas no topo da tela. */
export function Avisos() {
  const { avisos } = useAvisos();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.area, { top: insets.top + 12 }]} pointerEvents="box-none">
      {avisos.map(({ id, tipo, mensagem }) => (
        <Aparecer key={id} style={styles.largura}>
          <View style={styles.aviso} testID="aviso" role="alert" accessibilityLiveRegion="polite">
            <FontAwesomeIcon icon={TIPOS[tipo].icone} size={18} color={TIPOS[tipo].cor} />
            <Texto variante="rotulo" cor={COLORS.branco} style={{ flex: 1 }}>
              {mensagem}
            </Texto>
            <BotaoIcone icone={faTimes} rotulo="Fechar aviso" cor={COLORS.textoNoEscuro} onPress={() => fecharAviso(id)} />
          </View>
        </Aparecer>
      ))}
    </View>
  );
}

/** Pergunta de confirmação da web; no celular quem pergunta é o sistema. */
export function CaixaConfirmacao() {
  const { confirmacao } = useAvisos();
  if (!confirmacao) return null;
  const { titulo, mensagem, botao, executar } = confirmacao;

  return (
    <Janela
      visivel
      titulo={titulo}
      onFechar={fecharConfirmacao}
      largura={440}
      fecharFora
      rodape={
        <>
          <Botao titulo="Voltar" variante="contorno" onPress={fecharConfirmacao} />
          <Botao
            titulo={botao}
            variante="perigo"
            accessibilityLabel={`Confirmar: ${botao}`}
            onPress={() => {
              fecharConfirmacao();
              executar();
            }}
          />
        </>
      }
    >
      <Texto>{mensagem}</Texto>
    </Janela>
  );
}

const styles = StyleSheet.create({
  area: {
    position: Platform.OS === 'web' ? ('fixed' as 'absolute') : 'absolute',
    left: 12,
    right: 12,
    zIndex: 10000, // acima das janelas
    alignItems: 'center',
    gap: 8,
  },
  largura: { width: '100%', maxWidth: 480 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
    minHeight: 52,
    backgroundColor: COLORS.marinho,
    borderRadius: BORDER_RADIUS.md,
    boxShadow: '0 8px 24px rgba(8, 24, 80, 0.3)',
  },
});
