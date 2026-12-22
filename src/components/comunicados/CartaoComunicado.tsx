import React from 'react';
import { View } from 'react-native';
import { Cartao, Texto } from '@/components/ui';
import { Comunicado } from '@/types/comunicadoTypes';

export function CartaoComunicado({ comunicado, acoes }: { comunicado: Comunicado; acoes?: React.ReactNode }) {
  const { assunto, mensagem, dataEnvio, remetente, destinatarios } = comunicado;
  return (
    <Cartao style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Texto variante="item">{assunto}</Texto>
          <Texto variante="detalhe">
            {remetente ? `${remetente.nome}, ${dataEnvio}` : dataEnvio}
          </Texto>
        </View>
        <View style={{ flexDirection: 'row' }}>{acoes}</View>
      </View>
      <Texto>{mensagem}</Texto>
      <Texto variante="detalhe">Para: {destinatarios.map((d) => d.nome).join(', ')}</Texto>
    </Cartao>
  );
}
