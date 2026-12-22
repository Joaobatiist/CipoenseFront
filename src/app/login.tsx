import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { isAxiosError } from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aparecer, Botao, BotaoIcone, Campo, Listras, Texto } from '@/components/ui';
import { rotaInicial, ROUTES } from '@/constants/routes';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { useResponsive } from '@/hooks/useResponsive';
import { authService } from '@/services/authService';
import { avisar, mensagemDeErro } from '@/utils/aviso';

export default function LoginScreen() {
  const { isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState<{ email?: string; senha?: string }>({});

  const entrar = async () => {
    const faltando = {
      email: email.trim() ? undefined : 'Digite seu email.',
      senha: senha ? undefined : 'Digite sua senha.',
    };
    setErros(faltando);
    if (faltando.email || faltando.senha) return;

    setCarregando(true);
    try {
      const { userRole } = await authService.login({ email: email.trim(), senha });
      router.replace(rotaInicial(userRole));
    } catch (error) {
      const mensagem = mensagemDeErro(error, 'Não foi possível entrar. Tente novamente.');
      if (isAxiosError(error) && error.response?.status === 401) setErros({ senha: mensagem });
      avisar.erro(mensagem);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.tela} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <ScrollView contentContainerStyle={[{ flexGrow: 1 }, isDesktop && { flexDirection: 'row' }]} keyboardShouldPersistTaps="handled">
        <LinearGradient
          colors={[COLORS.marinho, COLORS.azul]}
          style={[styles.capa, isDesktop ? styles.capaDesktop : { paddingTop: insets.top + 32 }]}
        >
          <Listras />
          <View style={[styles.voltar, { top: insets.top + 8 }]}>
            <BotaoIcone icone={faArrowLeft} rotulo="Voltar para o início" cor={COLORS.branco} onPress={() => router.replace(ROUTES.inicio)} />
          </View>
          <Aparecer>
            <Image
              source={require('../../assets/images/escudo-recorte.png')}
              style={isDesktop ? { width: 260, height: 320 } : { width: 122, height: 150 }}
              resizeMode="contain"
              alt="Escudo da Associação Desportiva Cipoense"
            />
          </Aparecer>
        </LinearGradient>

        <View style={[styles.formulario, isDesktop ? styles.formularioDesktop : styles.folha, { paddingBottom: insets.bottom + 32 }]}>
          <Aparecer ordem={1} style={styles.campos}>
            <View>
              <Texto variante="destaque" accessibilityRole="header">
                Seja bem-vindo
              </Texto>
              <Texto cor={COLORS.textoSuave}>Use o email e a senha cadastrados pelo clube.</Texto>
            </View>
            <Campo
              label="Email"
              placeholder="Email"
              value={email}
              onChangeText={(texto) => {
                setEmail(texto);
                setErros({});
              }}
              erro={erros.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              returnKeyType="next"
            />
            <Campo
              label="Senha"
              placeholder="Senha"
              value={senha}
              onChangeText={(texto) => {
                setSenha(texto);
                setErros({});
              }}
              erro={erros.senha}
              secureTextEntry
              autoComplete="current-password"
              returnKeyType="done"
              onSubmitEditing={entrar}
            />
            <Botao titulo="Entrar" onPress={entrar} carregando={carregando} />
          </Aparecer>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COLORS.branco },
  capa: { alignItems: 'center', justifyContent: 'center', paddingBottom: 60, overflow: 'hidden' },
  capaDesktop: { width: '46%', paddingBottom: 0, borderRightWidth: 4, borderRightColor: COLORS.dourado },
  voltar: { position: 'absolute', left: 8, zIndex: 1 },
  formulario: { padding: 24, backgroundColor: COLORS.branco },
  formularioDesktop: { flex: 1, justifyContent: 'center' },
  folha: {
    flexGrow: 1,
    marginTop: -28,
    paddingTop: 32,
    borderTopLeftRadius: BORDER_RADIUS.lg + 6,
    borderTopRightRadius: BORDER_RADIUS.lg + 6,
    borderTopWidth: 3,
    borderTopColor: COLORS.dourado,
  },
  campos: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 20 },
});
