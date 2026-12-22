import { faBell, faCalendarAlt, faChartLine, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CartaoComunicado } from '@/components/comunicados/CartaoComunicado';
import { CartaoEvento } from '@/components/eventos/CartaoEvento';
import { ProximoTreino, proximosTreinos } from '@/components/eventos/ProximoTreino';
import { Tela } from '@/components/layout';
import { Aparecer, BotaoIcone, Cartao, Esqueleto, Texto, Vazio } from '@/components/ui';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { Secao, useInicioAtleta } from '@/hooks/useInicioAtleta';
import { useResponsive } from '@/hooks/useResponsive';

interface BlocoProps<T> {
  titulo: string;
  secao: Secao<T>;
  vazio: React.ReactElement;
  children: (dados: NonNullable<T>) => React.ReactNode;
}

function Bloco<T>({ titulo, secao: { loading, error, data }, vazio, children }: BlocoProps<T>) {
  const semDados = !data || (Array.isArray(data) && data.length === 0);
  return (
    <View style={{ gap: 12 }}>
      <Texto variante="secao" accessibilityRole="header">
        {titulo}
      </Texto>
      {loading ? (
        <Esqueleto linhas={2} />
      ) : error || semDados ? (
        <Cartao>{error ? <Texto cor={COLORS.perigo}>{error}</Texto> : vazio}</Cartao>
      ) : (
        children(data as NonNullable<T>)
      )}
    </View>
  );
}

export default function InicioAtletaScreen() {
  const { userName } = useAuth();
  const { isDesktop } = useResponsive();
  const { eventos, analise, comunicados, ocultarComunicado } = useInicioAtleta();
  const agenda = { ...eventos, data: proximosTreinos(eventos.data ?? []) };

  return (
    <Tela titulo={`Olá, ${userName}!`} descricao="Seus treinos, recados e evolução.">
      <ProximoTreino eventos={eventos.data ?? []} />
      <View style={isDesktop ? styles.colunas : { gap: 28 }}>
        <View style={isDesktop ? styles.coluna : { gap: 28 }}>
          <Bloco
            titulo="Agenda de treinos"
            secao={agenda}
            vazio={<Vazio icone={faCalendarAlt} titulo="Nenhum treino marcado" texto="Quando a equipe marcar um treino, ele aparece aqui." />}
          >
            {(lista) => lista.map((evento, i) => (
              <Aparecer key={evento.id} ordem={i}>
                <CartaoEvento evento={evento} />
              </Aparecer>
            ))}
          </Bloco>
          <Bloco
            titulo="Comunicados"
            secao={comunicados}
            vazio={<Vazio icone={faBell} titulo="Nenhum comunicado" texto="Os recados da equipe para você aparecem aqui." />}
          >
            {(lista) => lista.map((comunicado, i) => (
              <Aparecer key={comunicado.id} ordem={i}>
                <CartaoComunicado
                  comunicado={comunicado}
                  acoes={<BotaoIcone icone={faEyeSlash} rotulo={`Ocultar comunicado ${comunicado.assunto}`} onPress={() => ocultarComunicado(comunicado.id)} />}
                />
              </Aparecer>
            ))}
          </Bloco>
        </View>
        <View style={isDesktop ? styles.coluna : undefined}>
          <Bloco
            titulo="Meu desempenho"
            secao={analise}
            vazio={<Vazio icone={faChartLine} titulo="Ainda sem análise" texto="Ela fica pronta depois da sua primeira avaliação." />}
          >
            {(minha) => (
              <Cartao style={{ gap: 10 }}>
                <Texto variante="detalhe">Análise de {new Date(minha.dataAnalise!).toLocaleDateString('pt-BR')}</Texto>
                {minha.analiseDesempenhoIA.split('\n').filter((p) => p.trim()).map((paragrafo, i) => (
                  <Texto key={i}>{paragrafo}</Texto>
                ))}
              </Cartao>
            )}
          </Bloco>
        </View>
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  colunas: { flexDirection: 'row', gap: 28, marginTop: 8, alignItems: 'flex-start' },
  coluna: { flex: 1, gap: 28 },
});
