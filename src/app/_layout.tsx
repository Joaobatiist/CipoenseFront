import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { Slot, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Avisos, CaixaConfirmacao } from '@/components/ui';
import { COLORS } from '@/constants/theme';
import '@/utils/calendarioPtBr';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [carregadas, erro] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  });
  const pronto = carregadas || !!erro; // sem as fontes o app abre com as do sistema

  useEffect(() => {
    if (pronto) SplashScreen.hideAsync();
  }, [pronto]);

  if (!pronto && Platform.OS !== 'web') return null;

  return (
    // Presa às bordas: na web, o elemento em volta cresce com o conteúdo e as telas não rolariam
    <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.fundo }]}>
      <StatusBar style="light" />
      <Slot />
      <CaixaConfirmacao />
      <Avisos />
    </View>
  );
}
