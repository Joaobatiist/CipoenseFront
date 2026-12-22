import { faClock, faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Info, Listras, Texto } from '@/components/ui';
import { rotuloSubdivisao } from '@/constants/atleta';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { Evento } from '@/types/eventoTypes';
import { hojeIso } from '@/utils/data';
import { DataEvento } from './CartaoEvento';

/** Treinos de hoje em diante, do mais próximo ao mais distante. */
export const proximosTreinos = (eventos: Evento[]) => {
  const hoje = hojeIso();
  return eventos
    .filter((evento) => evento.data >= hoje)
    .sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`));
};

const quando = (data: string) => {
  const dias = Math.round((Date.parse(data) - Date.parse(hojeIso())) / 86400000);
  if (dias === 0) return 'Hoje';
  return dias === 1 ? 'Amanhã' : `Em ${dias} dias`;
};

export function ProximoTreino({ eventos }: { eventos: Evento[] }) {
  const evento = proximosTreinos(eventos)[0];
  if (!evento) return null;
  return (
    <LinearGradient colors={[COLORS.marinho, COLORS.azul]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cartao}>
      <Listras />
      <DataEvento data={evento.data} destaque />
      <View style={{ flex: 1, gap: 4 }}>
        <Texto variante="rotulo" cor={COLORS.dourado}>
          Próximo treino: {quando(evento.data).toLowerCase()}
        </Texto>
        <Texto variante="titulo" cor={COLORS.branco}>
          {evento.descricao}
        </Texto>
        <View style={styles.infos}>
          <Info icone={faClock} cor={COLORS.textoNoEscuro}>{evento.horario}</Info>
          <Info icone={faMapMarkerAlt} cor={COLORS.textoNoEscuro}>{evento.local}</Info>
          {evento.subDivisao && <Texto variante="detalhe" cor={COLORS.textoNoEscuro}>{rotuloSubdivisao(evento.subDivisao)}</Texto>}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 20, borderRadius: BORDER_RADIUS.lg, overflow: 'hidden' },
  infos: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4 },
});
