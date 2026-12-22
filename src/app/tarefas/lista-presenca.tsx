import { faCalendarAlt, faCheck, faClipboardCheck, faTimes, faUsers } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Tela } from '@/components/layout';
import { Aparecer, Botao, Cartao, Esqueleto, Iniciais, Segmentos, Seletor, Texto, Vazio } from '@/components/ui';
import { rotuloSubdivisao } from '@/constants/atleta';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { useListaPresenca } from '@/hooks/useListaPresenca';
import { paraDataBr } from '@/utils/data';

export default function ListaPresencaScreen() {
  const {
    alunos,
    eventosDisponiveis,
    selectedEventoId,
    viewMode,
    loading,
    saving,
    setViewMode,
    salvarPresenca,
    setSelectedEventoId,
    handleStatusChange,
    marcarTodos,
    fetchAlunosForEvent,
  } = useListaPresenca();

  // O histórico mostra só quem já teve a presença salva
  const historico = viewMode === 'historico';
  const lista = historico ? alunos.filter((aluno) => aluno.id !== null && aluno.presente !== null) : alunos;
  const presentes = lista.filter((aluno) => aluno.presente === true).length;
  const ausentes = lista.filter((aluno) => aluno.presente === false).length;
  const marcados = presentes + ausentes;

  return (
    <Tela
      titulo="Lista de presença"
      rodape={
        !loading &&
        lista.length > 0 && (
          <>
            <Texto variante="detalhe" style={{ flex: 1 }}>
              {marcados} de {lista.length} marcados
            </Texto>
            <Botao titulo="Salvar presenças" onPress={salvarPresenca} carregando={saving} disabled={marcados === 0} />
          </>
        )
      }
    >
      <Seletor
        label="Treino"
        placeholder="Escolha o treino"
        value={selectedEventoId}
        onChange={setSelectedEventoId}
        disabled={eventosDisponiveis.length === 0}
        opcoes={eventosDisponiveis.map((evento) => ({
          value: evento.id,
          label: `${evento.descricao}, ${paraDataBr(evento.data)}`,
          detalhe: [evento.horario, evento.local, evento.subDivisao && rotuloSubdivisao(evento.subDivisao)].filter(Boolean).join(', '),
        }))}
      />
      {selectedEventoId && (
        <Segmentos
          valor={historico ? 'historico' : 'registro'}
          onChange={setViewMode}
          opcoes={[
            { valor: 'registro', titulo: 'Fazer chamada' },
            { valor: 'historico', titulo: 'Histórico' },
          ]}
        />
      )}

      {loading ? (
        <Esqueleto linhas={5} altura={72} />
      ) : !selectedEventoId ? (
        <Cartao>
          <Vazio icone={faCalendarAlt} titulo="Nenhum treino marcado" texto="Marque um treino na agenda para fazer a chamada." />
        </Cartao>
      ) : lista.length === 0 ? (
        <Cartao>
          {historico ? (
            <Vazio icone={faClipboardCheck} titulo="Nenhuma presença registrada" texto="Faça a chamada deste treino para ver o histórico." />
          ) : (
            <Vazio
              icone={faUsers}
              titulo="Nenhum atleta neste treino"
              acao={{ titulo: 'Atualizar', onPress: () => fetchAlunosForEvent(selectedEventoId) }}
            />
          )}
        </Cartao>
      ) : (
        <>
          <Cartao style={styles.resumo}>
            <Total valor={presentes} titulo="Presentes" cor={COLORS.sucesso} />
            <Total valor={ausentes} titulo="Ausentes" cor={COLORS.perigo} />
            <Total valor={marcados ? `${((presentes / marcados) * 100).toFixed(0)}%` : '0%'} titulo="Presença" cor={COLORS.azul} />
          </Cartao>
          {!historico && <Botao titulo="Marcar todos como presentes" icone={faCheck} variante="suave" pequeno onPress={() => marcarTodos(true)} />}
          <View style={{ gap: 8 }}>
            {lista.map((aluno, i) => (
              <Aparecer key={aluno.atletaId} ordem={i}>
                <Cartao style={styles.aluno}>
                  <Iniciais nome={aluno.nome} tamanho={44} />
                  <Texto variante="item" style={{ flex: 1 }} numberOfLines={2}>
                    {aluno.nome}
                  </Texto>
                  <Marcador
                    ativo={aluno.presente === true}
                    icone={faCheck}
                    cor={COLORS.sucesso}
                    rotulo={`Marcar ${aluno.nome} como presente`}
                    onPress={() => handleStatusChange(aluno.atletaId, true)}
                  />
                  <Marcador
                    ativo={aluno.presente === false}
                    icone={faTimes}
                    cor={COLORS.perigo}
                    rotulo={`Marcar ${aluno.nome} como ausente`}
                    onPress={() => handleStatusChange(aluno.atletaId, false)}
                  />
                </Cartao>
              </Aparecer>
            ))}
          </View>
        </>
      )}
    </Tela>
  );
}

function Total({ valor, titulo, cor }: { valor: number | string; titulo: string; cor: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Texto style={styles.numero} cor={cor}>
        {valor}
      </Texto>
      <Texto variante="detalhe">{titulo}</Texto>
    </View>
  );
}

interface MarcadorProps {
  ativo: boolean;
  icone: typeof faCheck;
  cor: string;
  rotulo: string;
  onPress: () => void;
}

function Marcador({ ativo, icone, cor, rotulo, onPress }: MarcadorProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: ativo }}
      style={[styles.marcador, { borderColor: ativo ? cor : COLORS.bordaCampo, backgroundColor: ativo ? cor : COLORS.branco }]}
    >
      <FontAwesomeIcon icon={icone} size={18} color={ativo ? COLORS.branco : cor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  resumo: { flexDirection: 'row' },
  numero: { fontFamily: FONTES.titulo, fontSize: 34, lineHeight: 38 },
  aluno: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  marcador: { width: 48, height: 48, borderRadius: BORDER_RADIUS.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
