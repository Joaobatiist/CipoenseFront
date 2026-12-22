import { faCamera, faSignOutAlt, faUser } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Tela } from '@/components/layout';
import { Aparecer, Botao, Cartao, Esqueleto, Grade, Iniciais, Secao, Selo, Texto, Vazio } from '@/components/ui';
import { rotuloPosicao, rotuloSubdivisao } from '@/constants/atleta';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { usePerfilAtleta } from '@/hooks/usePerfilAtleta';
import { useSair } from '@/hooks/useSair';

export default function PerfilAtletaScreen() {
  const { atleta, loading, uploading, trocarFoto } = usePerfilAtleta();
  const sair = useSair();

  const dados = atleta && [
    ['Matrícula', String(atleta.matricula)],
    ['Email', atleta.email],
    ['Data de nascimento', atleta.dataNascimento],
    ['Contato do responsável', atleta.contatoResponsavel],
    ...(atleta.contatoExtra ? [['Segundo contato', atleta.contatoExtra]] : []),
  ];

  return (
    <Tela titulo="Meu perfil">
      {loading ? (
        <Esqueleto altura={180} linhas={2} />
      ) : !atleta || !dados ? (
        <Cartao>
          <Vazio icone={faUser} titulo="Não foi possível abrir seu perfil" texto="Confira sua internet e tente de novo em instantes." />
        </Cartao>
      ) : (
        <Aparecer style={{ gap: 16 }}>
          <Cartao style={styles.topo}>
            {atleta.foto ? <Image source={{ uri: atleta.foto }} style={styles.foto} alt="Sua foto" /> : <Iniciais nome={atleta.nome} tamanho={120} />}
            <View style={styles.identidade}>
              <Texto variante="titulo">{atleta.nome}</Texto>
              <View style={styles.selos}>
                <Selo texto={rotuloSubdivisao(atleta.subDivisao)} />
                {atleta.posicao && <Selo texto={rotuloPosicao(atleta.posicao)} tom="dourado" />}
              </View>
              <Botao
                titulo={atleta.foto ? 'Trocar foto' : 'Adicionar foto'}
                icone={faCamera}
                variante="suave"
                pequeno
                carregando={uploading}
                onPress={trocarFoto}
                style={{ alignSelf: 'flex-start', marginTop: 4 }}
              />
            </View>
          </Cartao>
          <Secao titulo="Informações pessoais">
            <Grade>
              {dados.map(([rotulo, valor]) => (
                <View key={rotulo}>
                  <Texto variante="detalhe">{rotulo}</Texto>
                  <Texto variante="item">{valor || 'Não informado'}</Texto>
                </View>
              ))}
            </Grade>
          </Secao>
        </Aparecer>
      )}
      <Botao titulo="Sair da conta" icone={faSignOutAlt} variante="contorno" onPress={sair} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  foto: { width: 120, height: 120, borderRadius: BORDER_RADIUS.md, borderWidth: 3, borderColor: COLORS.dourado },
  identidade: { flexShrink: 1, gap: 8 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
