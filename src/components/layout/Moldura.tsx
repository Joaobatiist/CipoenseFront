import { faBars, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { Href, router, usePathname } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Janela, Texto } from '@/components/ui';
import { atalhosDoCargo, ItemMenu, menuDoCargo } from '@/constants/menu';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { useResponsive } from '@/hooks/useResponsive';
import { useSair } from '@/hooks/useSair';
import { UserRole } from '@/types/authTypes';

const CARGOS: Record<UserRole, string> = {
  SUPERVISOR: 'Supervisor',
  COORDENADOR: 'Coordenador',
  TECNICO: 'Técnico',
  ATLETA: 'Atleta',
};

interface MolduraProps {
  userRole: UserRole;
  userName: string;
  children: React.ReactNode;
}

/** Navegação em volta das telas: menu lateral no computador, barra embaixo no celular e no tablet. */
export function Moldura({ userRole, userName, children }: MolduraProps) {
  const { isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);
  const sair = useSair();

  const abrir = (rota: string) => {
    setMenuAberto(false);
    router.navigate(rota as Href);
  };

  const menu = (escuro: boolean) => (
    <>
      {menuDoCargo(userRole).map((grupo) => (
        <View key={grupo.titulo} style={styles.grupo}>
          <Texto variante="detalhe" cor={escuro ? COLORS.textoNoEscuro : undefined} style={styles.tituloGrupo}>
            {grupo.titulo}
          </Texto>
          {grupo.itens.map((item) => (
            <ItemLateral key={item.rota} item={item} escuro={escuro} ativo={pathname === item.rota} onPress={() => abrir(item.rota)} />
          ))}
        </View>
      ))}
      <ItemLateral
        item={{ titulo: 'Sair', icone: faSignOutAlt, rota: '' }}
        escuro={escuro}
        ativo={false}
        onPress={() => {
          setMenuAberto(false);
          sair();
        }}
      />
    </>
  );

  if (isDesktop) {
    return (
      <View style={styles.desktop}>
        <View style={styles.lateral} role="navigation">
          <View style={styles.marca}>
            <Image source={require('../../../assets/images/escudo-recorte.png')} style={styles.escudo} resizeMode="contain" alt="" />
            <View style={{ flex: 1 }}>
              <Texto variante="item" cor={COLORS.branco} numberOfLines={1}>
                {userName}
              </Texto>
              <Texto variante="detalhe" cor={COLORS.textoNoEscuro}>
                {CARGOS[userRole]}
              </Texto>
            </View>
          </View>
          <ScrollView contentContainerStyle={styles.itensLaterais}>{menu(true)}</ScrollView>
        </View>
        <View style={styles.conteudo}>{children}</View>
      </View>
    );
  }

  const atalhos = atalhosDoCargo(userRole);
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.conteudo}>{children}</View>
      <View style={[styles.barra, { paddingBottom: insets.bottom }]} role="navigation">
        {atalhos.map((item) => (
          <Atalho key={item.rota} titulo={item.curto ?? item.titulo} icone={item.icone} ativo={pathname === item.rota} onPress={() => abrir(item.rota)} />
        ))}
        {userRole !== 'ATLETA' && (
          <Atalho
            titulo="Menu"
            icone={faBars}
            ativo={!atalhos.some((item) => item.rota === pathname)}
            onPress={() => setMenuAberto(true)}
          />
        )}
      </View>
      <Janela visivel={menuAberto} titulo={userName} onFechar={() => setMenuAberto(false)} fecharFora>
        {menu(false)}
      </Janela>
    </View>
  );
}

function ItemLateral({ item, ativo, escuro, onPress }: { item: ItemMenu; ativo: boolean; escuro: boolean; onPress: () => void }) {
  const cor = escuro ? COLORS.branco : ativo ? COLORS.azul : COLORS.texto;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
      style={({ pressed, hovered }: any) => [
        styles.item,
        (ativo || pressed || hovered) && { backgroundColor: escuro ? 'rgba(255, 255, 255, 0.1)' : COLORS.azulSuave },
      ]}
    >
      <FontAwesomeIcon icon={item.icone} size={17} color={ativo && escuro ? COLORS.dourado : cor} />
      <Texto style={{ fontFamily: ativo ? FONTES.forte : FONTES.media }} cor={cor}>
        {item.titulo}
      </Texto>
    </Pressable>
  );
}

function Atalho({ titulo, icone, ativo, onPress }: { titulo: string; icone: ItemMenu['icone']; ativo: boolean; onPress: () => void }) {
  const cor = ativo ? COLORS.azul : COLORS.textoSuave;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={titulo} accessibilityState={{ selected: ativo }} style={styles.atalho}>
      <View style={[styles.marcaAtalho, ativo && { backgroundColor: COLORS.dourado }]} />
      <FontAwesomeIcon icon={icone} size={19} color={cor} />
      <Texto style={{ fontFamily: ativo ? FONTES.forte : FONTES.media, fontSize: 12, lineHeight: 16 }} cor={cor} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {titulo}
      </Texto>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  desktop: { flex: 1, flexDirection: 'row' },
  conteudo: { flex: 1, minWidth: 0 },
  lateral: { width: 272, backgroundColor: COLORS.marinho },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 20,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.dourado,
  },
  escudo: { width: 46, height: 56 },
  itensLaterais: { padding: 12, gap: 14 },
  grupo: { gap: 2 },
  tituloGrupo: { paddingHorizontal: 12, paddingBottom: 4 },
  item: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  barra: { flexDirection: 'row', backgroundColor: COLORS.branco, borderTopWidth: 1, borderTopColor: COLORS.borda },
  atalho: { flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 4 },
  marcaAtalho: { position: 'absolute', top: -1, width: 36, height: 3, borderRadius: 2 },
});
