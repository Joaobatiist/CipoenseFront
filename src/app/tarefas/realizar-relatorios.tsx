import { faCheck } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Tela } from '@/components/layout';
import { Botao, Campo, Grade, Secao, Seletor, Surgir, Texto } from '@/components/ui';
import { rotuloPosicao, rotuloSubdivisao, SUBDIVISOES } from '@/constants/atleta';
import { ATRIBUTOS_TATICOS, ATRIBUTOS_TECNICOS } from '@/constants/avaliacao';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { TextosAvaliacao, useRelatorioForm } from '@/hooks/useRelatorioForm';

const TODAS = 'TODAS';
const NOTAS = [1, 2, 3, 4, 5];

interface NotasProps<T extends Record<string, number>> {
  atributos: { [K in keyof T]: string };
  valores: T;
  onChange: (valores: T) => void;
}

function Notas<T extends Record<string, number>>({ atributos, valores, onChange }: NotasProps<T>) {
  return (
    <Grade>
      {(Object.keys(atributos) as (keyof T & string)[]).map((atributo) => (
        <View key={atributo} style={{ gap: 6 }} role="radiogroup" accessibilityLabel={atributos[atributo]}>
          <Texto variante="rotulo">{atributos[atributo]}</Texto>
          <View style={styles.notas}>
            {NOTAS.map((nota) => {
              const ativa = valores[atributo] === nota;
              return (
                <Pressable
                  key={nota}
                  onPress={() => onChange({ ...valores, [atributo]: nota })}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: ativa }}
                  accessibilityLabel={`${atributos[atributo]}: nota ${nota}`}
                  style={[styles.nota, ativa && styles.notaAtiva]}
                >
                  <Texto style={styles.numero} cor={ativa ? COLORS.branco : COLORS.textoSuave}>
                    {nota}
                  </Texto>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </Grade>
  );
}

export default function RealizarRelatoriosScreen() {
  const {
    scrollViewRef,
    nomeAvaliador,
    atletasFiltrados,
    atleta,
    setAtletaId,
    subdivisao,
    filtrarSubdivisao,
    desempenho,
    setDesempenho,
    tatico,
    setTatico,
    textos,
    setTextos,
    salvando,
    salvar,
  } = useRelatorioForm();

  const campo = (nome: keyof TextosAvaliacao) => ({
    value: textos[nome],
    onChangeText: (texto: string) => setTextos({ ...textos, [nome]: texto }),
  });

  return (
    <Tela
      titulo="Avaliação de desempenho"
      descricao="As notas vão de 1 (precisa melhorar) a 5 (excelente)."
      scrollRef={scrollViewRef}
      rodape={
        <>
          <Texto variante="detalhe" style={{ flex: 1 }} numberOfLines={2}>
            {atleta ? atleta.nomeCompleto : 'Escolha o atleta para salvar'}
          </Texto>
          <Botao titulo="Salvar avaliação" icone={faCheck} onPress={salvar} carregando={salvando} disabled={!atleta} />
        </>
      }
    >
      <Surgir>
        <Secao titulo="Quem está sendo avaliado" descricao={`Avaliador: ${nomeAvaliador}`}>
          <Grade>
            <Seletor
              label="Filtrar por subdivisão"
              placeholder="Todas"
              value={subdivisao ?? TODAS}
              opcoes={[{ label: 'Todas', value: TODAS }, ...SUBDIVISOES]}
              onChange={(valor) => filtrarSubdivisao(valor === TODAS ? null : valor)}
            />
            <Seletor
              label="Atleta"
              placeholder="Selecione um atleta"
              value={atleta?.id ?? null}
              opcoes={atletasFiltrados.map((item) => ({
                label: item.nomeCompleto,
                value: item.id,
                detalhe: `${rotuloSubdivisao(item.subDivisao)}, ${rotuloPosicao(item.posicao)}`,
              }))}
              onChange={setAtletaId}
              obrigatorio
            />
            <Campo label="Data da avaliação" placeholder="DD/MM/AAAA" mascara="data" {...campo('dataAvaliacao')} obrigatorio />
            <Campo label="Período" placeholder="Período" {...campo('periodoTreino')} />
          </Grade>
        </Secao>
      </Surgir>

      <Surgir>
        <Secao titulo="Técnica">
          <Notas atributos={ATRIBUTOS_TECNICOS} valores={{ ...desempenho }} onChange={setDesempenho} />
        </Secao>
      </Surgir>
      <Surgir>
        <Secao titulo="Tática, psicológica e física">
          <Notas atributos={ATRIBUTOS_TATICOS} valores={{ ...tatico }} onChange={setTatico} />
        </Secao>
      </Surgir>

      <Surgir>
        <Secao titulo="Observações" descricao="Quanto mais detalhes, melhor fica a análise da IA.">
          <Grade>
            <Campo label="Pontos fortes" placeholder="Pontos Fortes" multiline {...campo('pontosFortes')} />
            <Campo label="Pontos fracos" placeholder="Pontos Fracos" multiline {...campo('pontosFracos')} />
            <Campo label="Áreas de aprimoramento" placeholder="Áreas de Aprimoramento" multiline {...campo('areasAprimoramento')} />
            <Campo label="Metas e objetivos" placeholder="Metas/Planos/Objetivos" multiline {...campo('metasObjetivos')} />
            <Campo label="Feedback do treinador" placeholder="Feedback do Treinador" multiline {...campo('feedbackTreinador')} />
            <Campo label="Feedback do avaliador" placeholder="Feedback do Avaliador" multiline {...campo('feedbackAvaliador')} />
          </Grade>
        </Secao>
      </Surgir>
    </Tela>
  );
}

const styles = StyleSheet.create({
  notas: { flexDirection: 'row', gap: 6 },
  nota: {
    flex: 1,
    height: 46,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.bordaCampo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notaAtiva: { backgroundColor: COLORS.azul, borderColor: COLORS.azul },
  numero: { fontFamily: FONTES.titulo, fontSize: 20, lineHeight: 24 },
});
