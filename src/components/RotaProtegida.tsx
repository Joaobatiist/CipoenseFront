import { Redirect, Slot, usePathname } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Moldura } from '@/components/layout/Moldura';
import { COLORS } from '@/constants/theme';
import { rotaInicial, ROTAS_GESTAO, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types/authTypes';

/** Layout das pastas que exigem login. Quem não pode abrir a tela volta para a sua página inicial. */
export function RotaProtegida({ roles }: { roles: UserRole[] }) {
  const pathname = usePathname();
  const { userRole, userName, isGestao, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.azul} />
      </View>
    );
  }
  if (!userRole) return <Redirect href={ROUTES.login} />;

  const permitido = roles.includes(userRole) && (isGestao || !ROTAS_GESTAO.includes(pathname));
  if (!permitido) return <Redirect href={rotaInicial(userRole)} />;

  return (
    <Moldura userRole={userRole} userName={userName}>
      <Slot />
    </Moldura>
  );
}
