import { faClock, faMapMarkerAlt, faPen, faTrashAlt, faUserTie } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BotaoIcone, Cartao, Info, Selo, Texto } from '@/components/ui';
import { rotuloSubdivisao } from '@/constants/atleta';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { Evento } from '@/types/eventoTypes';
import { hojeIso } from '@/utils/data';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function DataEvento({ data, destaque }: { data: string; destaque?: boolean }) {
  const [, mes, dia] = data.split('-');
  return (
    <View style={[styles.data, destaque && { backgroundColor: COLORS.dourado }]}>
      <Texto style={styles.dia} cor={destaque ? COLORS.marinho : COLORS.azul}>
        {dia}
      </Texto>
      <Texto style={styles.mes} cor={destaque ? COLORS.marinho : COLORS.azul}>
        {MESES[Number(mes) - 1]}
      </Texto>
    </View>
  );
}

interface CartaoEventoProps {
  evento: Evento;
  onEditar?: (evento: Evento) => void;
  /** Ausente para quem não pode excluir. */
  onExcluir?: (id: string) => void;
}

export function CartaoEvento({ evento, onEditar, onExcluir }: CartaoEventoProps) {
  return (
    <Cartao style={styles.cartao}>
      <DataEvento data={evento.data} destaque={evento.data === hojeIso()} />
      <View style={{ flex: 1, gap: 4 }}>
        <Texto variante="item">{evento.descricao}</Texto>
        <Info icone={faClock}>{evento.horario}</Info>
        <Info icone={faMapMarkerAlt}>{evento.local}</Info>
        <Info icone={faUserTie}>{evento.professor}</Info>
        {evento.subDivisao && (
          <View style={{ marginTop: 4 }}>
            <Selo texto={rotuloSubdivisao(evento.subDivisao)} />
          </View>
        )}
      </View>
      <View>
        {onEditar && <BotaoIcone icone={faPen} rotulo={`Editar treino ${evento.descricao}`} onPress={() => onEditar(evento)} />}
        {onExcluir && (
          <BotaoIcone icone={faTrashAlt} rotulo={`Excluir treino ${evento.descricao}`} cor={COLORS.perigo} onPress={() => onExcluir(evento.id)} />
        )}
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', gap: 16, paddingRight: 8 },
  data: {
    width: 60,
    height: 68,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.azulSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dia: { fontFamily: FONTES.titulo, fontSize: 32, lineHeight: 34 },
  mes: { fontFamily: FONTES.forte, fontSize: 14, lineHeight: 16 },
});
