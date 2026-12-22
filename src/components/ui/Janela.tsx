import { faTimes } from '@fortawesome/free-solid-svg-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { useResponsive } from '@/hooks/useResponsive';
import { DRIVER_NATIVO, semMovimento } from './Aparecer';
import { Avisos } from './Avisos';
import { BotaoIcone } from './Botao';
import { Rolagem } from './Rolagem';
import { Texto } from './Texto';

interface JanelaProps {
  visivel: boolean;
  titulo: string;
  onFechar: () => void;
  children: React.ReactNode;
  /** Botões fixos embaixo, sempre à vista. */
  rodape?: React.ReactNode;
  largura?: number;
  /** Fecha ao tocar fora. Deixe desligado em formulário, para não perder o que foi digitado. */
  fecharFora?: boolean;
}

/** Sobe do rodapé no celular; em telas maiores, abre no centro. */
export function Janela({ visivel, titulo, onFechar, children, rodape, largura = 560, fecharFora }: JanelaProps) {
  const { isCelular } = useResponsive();
  const insets = useSafeAreaInsets();
  const entrada = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visivel) return;
    entrada.setValue(semMovimento() ? 1 : 0);
    Animated.timing(entrada, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: DRIVER_NATIVO,
    }).start();
  }, [visivel, entrada]);

  const translateY = entrada.interpolate({ inputRange: [0, 1], outputRange: [isCelular ? 160 : 24, 0] });

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={[styles.fundo, !isCelular && styles.centro]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={fecharFora ? onFechar : undefined}
          accessible={false}
          tabIndex={-1}
        />
        <Animated.View
          style={[
            styles.painel,
            isCelular ? styles.folha : { maxWidth: largura, borderRadius: BORDER_RADIUS.lg },
            { transform: [{ translateY }], paddingBottom: isCelular ? insets.bottom : 0 },
          ]}
        >
          <View style={styles.cabecalho}>
            <Texto variante="secao" style={{ flex: 1 }} accessibilityRole="header">
              {titulo}
            </Texto>
            <BotaoIcone icone={faTimes} rotulo="Fechar" onPress={onFechar} cor={COLORS.textoSuave} />
          </View>
          <Rolagem style={styles.rolagem} corpoStyle={styles.corpo}>
            {children}
          </Rolagem>
          {rodape && <View style={styles.rodape}>{rodape}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
      {/* A janela cobre os avisos da tela, por isso eles também aparecem aqui */}
      <Avisos />
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8, 24, 80, 0.55)' },
  centro: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  painel: { width: '100%', maxHeight: '92%', backgroundColor: COLORS.branco, overflow: 'hidden' },
  folha: { borderTopLeftRadius: BORDER_RADIUS.lg, borderTopRightRadius: BORDER_RADIUS.lg },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borda,
  },
  rolagem: { flexGrow: 0, flexShrink: 1 },
  corpo: { padding: 20, gap: 18 },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borda,
  },
});
