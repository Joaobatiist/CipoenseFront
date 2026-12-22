import { faCalendarAlt, faChartLine, faComments, faUsers } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aparecer, Botao, Listras, Texto } from '@/components/ui';
import { rotaInicial, ROUTES } from '@/constants/routes';
import { COLORS, LARGURA_CONTEUDO } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useResponsive } from '@/hooks/useResponsive';

const RECURSOS = [
  { icone: faUsers, titulo: 'Elenco completo', texto: 'Ficha, documentos e foto de cada atleta, da Sub-4 à Sub-18.' },
  { icone: faCalendarAlt, titulo: 'Agenda do time', texto: 'Treinos por categoria e lista de presença no mesmo lugar.' },
  { icone: faChartLine, titulo: 'Desempenho', texto: 'Avaliações técnicas e táticas com análise para cada atleta.' },
  { icone: faComments, titulo: 'Comunicados', texto: 'Recados da equipe direto para quem precisa receber.' },
];

export default function InicioScreen() {
  const { isCelular, isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();
  const { userRole } = useAuth();

  // Quem já entrou não precisa passar pela apresentação de novo
  if (userRole) return <Redirect href={rotaInicial(userRole)} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.fundo }}>
      <LinearGradient
        colors={[COLORS.marinho, COLORS.azul]}
        style={[styles.capa, { paddingTop: insets.top + (isCelular ? 40 : 72), paddingBottom: isCelular ? 40 : 72 }]}
      >
        <Listras />
        <View style={[styles.capaConteudo, isDesktop && styles.capaDesktop]}>
          <Aparecer>
            <Image
              source={require('../../assets/images/escudo-recorte.png')}
              style={isDesktop ? { width: 280, height: 344 } : { width: 156, height: 192 }}
              resizeMode="contain"
              alt="Escudo da Associação Desportiva Cipoense"
            />
          </Aparecer>
          <Aparecer ordem={2} style={isDesktop ? styles.textoDesktop : styles.textoCelular}>
            <Texto
              accessibilityRole="header"
              variante="destaque"
              cor={COLORS.branco}
              style={[{ textAlign: isDesktop ? 'left' : 'center' }, isDesktop && { fontSize: 68, lineHeight: 68 }]}
            >
              O futebol do Cipoense, organizado.
            </Texto>
            <Texto cor={COLORS.textoNoEscuro} style={{ fontSize: 18, lineHeight: 27, textAlign: isDesktop ? 'left' : 'center' }}>
              Evolution reúne atletas, treinos, presença e desempenho da base em um só aplicativo.
            </Texto>
            <Botao
              titulo="Entrar na minha conta"
              variante="dourado"
              onPress={() => router.push(ROUTES.login)}
              style={isCelular ? { alignSelf: 'stretch' } : { alignSelf: isDesktop ? 'flex-start' : 'center' }}
            />
          </Aparecer>
        </View>
      </LinearGradient>
      <View style={styles.filete} />

      <View style={[styles.recursos, { paddingBottom: insets.bottom + 40 }]}>
        {RECURSOS.map(({ icone, titulo, texto }, i) => (
          <Aparecer key={titulo} ordem={i + 3} style={[styles.recurso, isCelular ? styles.recursoCelular : { width: isDesktop ? '25%' : '50%' }]}>
            <FontAwesomeIcon icon={icone} size={24} color={COLORS.azul} />
            <View style={isCelular && { flex: 1 }}>
              <Texto variante="secao">{titulo}</Texto>
              <Texto cor={COLORS.textoSuave}>{texto}</Texto>
            </View>
          </Aparecer>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  capa: { paddingHorizontal: 24, overflow: 'hidden' },
  capaConteudo: { width: '100%', maxWidth: LARGURA_CONTEUDO, alignSelf: 'center', alignItems: 'center', gap: 28 },
  capaDesktop: { flexDirection: 'row', gap: 72, justifyContent: 'center' },
  textoDesktop: { flex: 1, maxWidth: 620, gap: 22 },
  textoCelular: { gap: 18, maxWidth: 480, width: '100%' },
  filete: { height: 4, backgroundColor: COLORS.dourado },
  recursos: {
    width: '100%',
    maxWidth: LARGURA_CONTEUDO,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 28,
    paddingHorizontal: 8,
  },
  recurso: { padding: 16, gap: 12 },
  recursoCelular: { width: '100%', flexDirection: 'row', gap: 16 },
});
