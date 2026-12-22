import { faCalendarAlt, faPlus } from '@fortawesome/free-solid-svg-icons';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Comunicados } from '@/components/comunicados/Comunicados';
import { CartaoEvento } from '@/components/eventos/CartaoEvento';
import { FormEvento } from '@/components/eventos/FormEvento';
import { ProximoTreino, proximosTreinos } from '@/components/eventos/ProximoTreino';
import { Tela } from '@/components/layout';
import { Aparecer, Botao, Cartao, Esqueleto, Segmentos, Texto, Vazio } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useEventos } from '@/hooks/useEventos';
import { useResponsive } from '@/hooks/useResponsive';
import { Evento } from '@/types/eventoTypes';

export default function DashboardScreen() {
  const { userName, isGestao } = useAuth();
  const { isDesktop } = useResponsive();
  const { eventos, carregando, loading, saveEvento, deleteEvento } = useEventos();
  const [secao, setSecao] = useState<'agenda' | 'comunicados'>('agenda');
  const [periodo, setPeriodo] = useState<'proximos' | 'passados'>('proximos');
  const [formAberto, setFormAberto] = useState(false);
  const [emEdicao, setEmEdicao] = useState<Evento | null>(null);

  const proximos = proximosTreinos(eventos);
  const passados = eventos.filter((evento) => !proximos.includes(evento)).sort((a, b) => b.data.localeCompare(a.data));
  const lista = periodo === 'proximos' ? proximos : passados;

  const abrirForm = (evento: Evento | null) => {
    setEmEdicao(evento);
    setFormAberto(true);
  };

  const agenda = (
    <View style={styles.coluna}>
      <View style={styles.topo}>
        <Texto variante="secao" accessibilityRole="header">
          Agenda de treinos
        </Texto>
        <Botao titulo="Novo treino" icone={faPlus} pequeno onPress={() => abrirForm(null)} />
      </View>
      {passados.length > 0 && (
        <Segmentos
          valor={periodo}
          onChange={setPeriodo}
          opcoes={[
            { valor: 'proximos', titulo: `Próximos (${proximos.length})` },
            { valor: 'passados', titulo: `Passados (${passados.length})` },
          ]}
        />
      )}
      {carregando ? (
        <Esqueleto altura={120} />
      ) : lista.length === 0 ? (
        <Cartao>
          <Vazio
            icone={faCalendarAlt}
            titulo="Nenhum treino marcado"
            texto="Marque o próximo treino para a equipe e os atletas verem na agenda."
            acao={{ titulo: 'Marcar treino', onPress: () => abrirForm(null) }}
          />
        </Cartao>
      ) : (
        lista.map((evento, i) => (
          <Aparecer key={evento.id} ordem={i}>
            <CartaoEvento evento={evento} onEditar={abrirForm} onExcluir={isGestao ? deleteEvento : undefined} />
          </Aparecer>
        ))
      )}
    </View>
  );

  return (
    <Tela titulo={`Olá, ${userName}!`} descricao="Acompanhe os treinos e os recados da equipe.">
      <ProximoTreino eventos={eventos} />
      {isDesktop ? (
        <View style={styles.colunas}>
          <View style={{ flex: 3 }}>{agenda}</View>
          <View style={{ flex: 2 }}>
            <Comunicados />
          </View>
        </View>
      ) : (
        <>
          <Segmentos
            valor={secao}
            onChange={setSecao}
            opcoes={[
              { valor: 'agenda', titulo: 'Agenda' },
              { valor: 'comunicados', titulo: 'Comunicados' },
            ]}
          />
          {secao === 'agenda' ? agenda : <Comunicados />}
        </>
      )}
      {formAberto && (
        <FormEvento
          evento={emEdicao}
          userName={userName}
          salvando={loading}
          onSalvar={(dados) => saveEvento(dados, emEdicao?.id)}
          onFechar={() => setFormAberto(false)}
        />
      )}
    </Tela>
  );
}

const styles = StyleSheet.create({
  colunas: { flexDirection: 'row', alignItems: 'flex-start', gap: 28, marginTop: 8 },
  coluna: { gap: 12 },
  topo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
