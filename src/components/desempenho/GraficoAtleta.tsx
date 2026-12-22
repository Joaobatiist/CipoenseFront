import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Esqueleto, Secao, Seletor, Texto } from '@/components/ui';
import { ATRIBUTOS_TECNICOS } from '@/constants/avaliacao';
import { relatorioService } from '@/services/relatorioService';
import { AvaliacaoGeral } from '@/types/relatorioTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { BarraNota, COR_MEDIA, COR_NOTA } from './BarraNota';

/** dd-MM-yyyy → yyyyMMdd, para ordenar como texto. */
const chaveData = (data: string) => data.split('-').reverse().join('');

type Atributo = keyof typeof ATRIBUTOS_TECNICOS;
const ATRIBUTOS = Object.keys(ATRIBUTOS_TECNICOS) as Atributo[];

/** Notas técnicas de uma avaliação, comparadas com a média de todas as do atleta. */
export function GraficoAtleta({ atletaId }: { atletaId: string }) {
  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoGeral[] | null>(null);
  const [escolhidaId, setEscolhidaId] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    setAvaliacoes(null);
    setEscolhidaId(null);
    relatorioService
      .fetchAvaliacoes()
      .then((todas) => {
        if (!ativo) return;
        setAvaliacoes(
          todas
            .filter((avaliacao) => avaliacao.atletaId === atletaId && avaliacao.relatorioDesempenho)
            .sort((a, b) => chaveData(b.dataAvaliacao).localeCompare(chaveData(a.dataAvaliacao)))
        );
      })
      .catch((error) => {
        if (!ativo) return;
        setAvaliacoes([]);
        avisar.erro(mensagemDeErro(error, 'Não foi possível carregar as notas do atleta.'));
      });
    return () => {
      ativo = false;
    };
  }, [atletaId]);

  if (!avaliacoes) return <Esqueleto linhas={1} altura={320} />;

  const escolhida = avaliacoes.find((avaliacao) => avaliacao.id === escolhidaId) ?? avaliacoes[0];
  if (!escolhida) {
    return (
      <Secao titulo="Notas técnicas">
        <Texto variante="detalhe">Este atleta ainda não tem avaliação com notas.</Texto>
      </Secao>
    );
  }

  // Com uma avaliação só, a média seria a própria nota
  const compara = avaliacoes.length > 1;
  const media = (atributo: Atributo) =>
    avaliacoes.reduce((soma, avaliacao) => soma + avaliacao.relatorioDesempenho![atributo], 0) / avaliacoes.length;

  return (
    <Secao titulo="Notas técnicas" descricao="De 1 a 5">
      {compara && (
        <>
          <Seletor
            label="Avaliação"
            placeholder="Escolha a avaliação"
            value={escolhida.id}
            opcoes={avaliacoes.map((avaliacao) => ({
              value: avaliacao.id,
              label: avaliacao.dataAvaliacao.replace(/-/g, '/'),
              detalhe: `Avaliador: ${avaliacao.userName}`,
            }))}
            onChange={setEscolhidaId}
          />
          <View style={styles.legenda}>
            <View style={styles.serie}>
              <View style={{ width: 20, height: 8, borderRadius: 3, backgroundColor: COR_NOTA }} />
              <Texto variante="detalhe">Esta avaliação</Texto>
            </View>
            <View style={styles.serie}>
              <View style={{ width: 5, height: 14, borderRadius: 2, backgroundColor: COR_MEDIA }} />
              <Texto variante="detalhe">Média de {avaliacoes.length} avaliações</Texto>
            </View>
          </View>
        </>
      )}
      {!compara && <Texto variante="detalhe">Avaliação de {escolhida.dataAvaliacao.replace(/-/g, '/')}</Texto>}
      {ATRIBUTOS.map((atributo) => (
        <BarraNota
          key={atributo}
          titulo={ATRIBUTOS_TECNICOS[atributo]}
          nota={escolhida.relatorioDesempenho![atributo]}
          media={compara ? media(atributo) : undefined}
        />
      ))}
    </Secao>
  );
}

const styles = StyleSheet.create({
  legenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 6 },
  serie: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
