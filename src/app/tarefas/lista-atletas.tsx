import { faCheckCircle, faDownload, faFilePdf, faPhone, faTimesCircle, faTrashAlt, faUpload, faUserPlus, faUsers, faUserSlash } from '@fortawesome/free-solid-svg-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';
import { FotoAtleta } from '@/components/FotoAtleta';
import { TelaLista } from '@/components/layout';
import { Botao, BotaoIcone, Busca, Campo, Cartao, Grade, Info, Janela, Seletor, Selo, Texto, Vazio } from '@/components/ui';
import { POSICOES, rotuloPosicao, rotuloSubdivisao, SUBDIVISOES } from '@/constants/atleta';
import { ROUTES } from '@/constants/routes';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useListaAtletas } from '@/hooks/useListaAtletas';
import { useResponsive } from '@/hooks/useResponsive';
import { AtletaProfile, AtletaUpdate } from '@/types/atletaTypes';
import { formatarTelefone } from '@/utils/telefone';

export default function ListaAtletasScreen() {
  const { userRole } = useAuth();
  const { isCelular } = useResponsive();
  const {
    flatListRef,
    filteredData,
    selectedAtleta,
    editForm,
    loading,
    editLoading,
    uploadingPdf,
    searchTerm,
    focusIndex,
    setSearchTerm,
    setEditForm,
    closeModal,
    fetchAtletas,
    handleEditAtleta,
    handleSaveEdit,
    handleInativarAtleta,
    handleDownloadPdf,
    handlePdfUpload,
    handleDeleteMainPdf,
  } = useListaAtletas(isCelular ? 1 : 2);
  const [foto, setFoto] = useState<{ uri: string; nome: string } | null>(null);

  /** Liga um campo de texto ao formulário. */
  const campo = (nome: keyof AtletaUpdate) => ({
    value: (editForm[nome] as string | null | undefined) ?? '',
    onChangeText: (texto: string) => setEditForm({ ...editForm, [nome]: texto }),
  });

  const renderAtleta = (item: AtletaProfile, index: number) => (
    <Pressable onPress={() => handleEditAtleta(item)} accessibilityLabel={`Atleta ${item.nome}. Abrir ficha.`}>
      <Cartao style={[styles.cartao, Platform.OS === 'web' && focusIndex === index && { borderColor: COLORS.azulVivo }]}>
        <FotoAtleta url={item.fotoUrl} nome={item.nome} tamanho={64} onPress={(uri) => setFoto({ uri, nome: item.nome })} />
        <View style={{ flex: 1, gap: 6 }}>
          <View>
            <Texto variante="item" numberOfLines={1}>
              {item.nome}
            </Texto>
            <Texto variante="detalhe" numberOfLines={1}>
              {rotuloPosicao(item.posicao)}, matrícula {item.matricula}
            </Texto>
          </View>
          <View style={styles.selos}>
            <Selo texto={rotuloSubdivisao(item.subDivisao)} />
            {item.isAptoParaJogar ? <Selo texto="Apto" tom="sucesso" icone={faCheckCircle} /> : <Selo texto="Não apto" tom="perigo" icone={faTimesCircle} />}
          </View>
          {item.contatoResponsavel && <Info icone={faPhone}>{formatarTelefone(item.contatoResponsavel)}</Info>}
        </View>
        <View>
          {item.documentoPdfUrl && <BotaoIcone icone={faFilePdf} rotulo={`Baixar documento de ${item.nome}`} onPress={() => handleDownloadPdf(item)} />}
          <BotaoIcone icone={faUserSlash} rotulo={`Inativar atleta ${item.nome}`} cor={COLORS.perigo} onPress={() => handleInativarAtleta(item.id)} />
        </View>
      </Cartao>
    </Pressable>
  );

  return (
    <>
      <TelaLista
        titulo="Atletas"
        descricao={loading ? undefined : `${filteredData.length} no elenco`}
        acao={<Botao titulo="Cadastrar atleta" icone={faUserPlus} onPress={() => router.navigate(ROUTES.cadastro.atleta)} />}
        topo={<Busca placeholder="Buscar atleta por nome..." value={searchTerm} onChangeText={setSearchTerm} />}
        listRef={flatListRef}
        dados={filteredData}
        chave={(item) => item.id}
        renderItem={renderAtleta}
        carregando={loading}
        onAtualizar={fetchAtletas}
        vazio={
          searchTerm ? (
            <Vazio icone={faUsers} titulo="Nenhum atleta com esse nome" texto="Confira a escrita ou busque só pelo primeiro nome." />
          ) : (
            <Vazio icone={faUsers} titulo="Nenhum atleta cadastrado" acao={{ titulo: 'Atualizar lista', onPress: fetchAtletas }} />
          )
        }
      />

      <Janela
        visivel={selectedAtleta !== null}
        titulo="Editar atleta"
        onFechar={closeModal}
        largura={760}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={closeModal} disabled={editLoading} />
            <Botao titulo="Salvar" onPress={handleSaveEdit} carregando={editLoading} />
          </>
        }
      >
        {selectedAtleta && (
          <>
            <Texto variante="secao">Dados do atleta</Texto>
            <Grade>
              <Campo label="Nome" placeholder="Nome completo" {...campo('nome')} obrigatorio />
              <Campo label="Email" placeholder="email@example.com" keyboardType="email-address" autoCapitalize="none" {...campo('email')} obrigatorio />
              <Campo label="Data de nascimento" placeholder="DD/MM/AAAA" mascara="data" {...campo('dataNascimento')} />
              <Campo label="CPF" placeholder="000.000.000-00" mascara="cpf" {...campo('cpf')} />
              <Seletor
                label="Subdivisão"
                placeholder="Selecione a subdivisão"
                value={editForm.subDivisao ?? null}
                opcoes={SUBDIVISOES}
                onChange={(subDivisao) => setEditForm({ ...editForm, subDivisao })}
              />
              <Seletor
                label="Posição"
                placeholder="Selecione a posição"
                value={editForm.posicao ?? null}
                opcoes={POSICOES}
                onChange={(posicao) => setEditForm({ ...editForm, posicao })}
              />
              <Campo label="Endereço" placeholder="Endereço completo" {...campo('endereco')} />
            </Grade>
            <View style={styles.chave}>
              <View style={{ flex: 1 }}>
                <Texto variante="item">Apto para jogar</Texto>
                <Texto variante="detalhe">Desligue se o atleta estiver lesionado ou suspenso.</Texto>
              </View>
              <Switch
                accessibilityLabel="Apto para jogar"
                trackColor={{ false: COLORS.bordaCampo, true: COLORS.azul }}
                thumbColor={COLORS.branco}
                {...(Platform.OS === 'web' && ({ activeThumbColor: COLORS.dourado } as object))}
                value={editForm.isAptoParaJogar ?? false}
                onValueChange={(isAptoParaJogar) => setEditForm({ ...editForm, isAptoParaJogar })}
              />
            </View>

            <Texto variante="secao">Responsável</Texto>
            <Grade>
              <Campo label="Nome do responsável" placeholder="Nome do responsável" {...campo('nomeResponsavel')} />
              <Campo label="Contato do responsável" placeholder="(XX) XXXXX-XXXX" mascara="telefone" {...campo('contatoResponsavel')} />
              <Campo label="Segundo contato" placeholder="(XX) XXXXX-XXXX" mascara="telefone" {...campo('contatoExtra')} />
            </Grade>

            <Texto variante="secao">Escola</Texto>
            <Grade>
              <Campo label="Escola" placeholder="Nome da escola" {...campo('escola')} />
              <Campo label="Ano escolar" placeholder="Ex: 8º ano" {...campo('anoEscolar')} />
              <Campo label="Contato da escola" placeholder="Telefone ou email da escola" {...campo('contatoEscola')} />
              <Campo label="Horário de aula" placeholder="Ex: 07:00 às 12:00" {...campo('horarioDeAula')} />
            </Grade>

            <Texto variante="secao">Saúde</Texto>
            <Campo label="Tipo sanguíneo" placeholder="Ex: A+, B-, O+, AB-" {...campo('tipoSanguineo')} />
            <Grade>
              <Campo label="Alergias" placeholder="Descreva alergias conhecidas" multiline {...campo('alergias')} />
              <Campo label="Problemas de saúde" placeholder="Descreva problemas de saúde conhecidos" multiline {...campo('problemaDeSaude')} />
            </Grade>

            <Texto variante="secao">Documento em PDF</Texto>
            {!selectedAtleta.documentoPdfUrl && <Texto variante="detalhe">Nenhum PDF enviado.</Texto>}
            <View style={styles.selos}>
              {selectedAtleta.documentoPdfUrl && (
                <Botao titulo="Baixar" icone={faDownload} variante="suave" pequeno onPress={() => handleDownloadPdf(selectedAtleta)} />
              )}
              <Botao
                titulo={selectedAtleta.documentoPdfUrl ? 'Trocar' : 'Adicionar PDF'}
                icone={faUpload}
                variante="suave"
                pequeno
                carregando={uploadingPdf}
                onPress={() => handlePdfUpload(selectedAtleta.id)}
              />
              {selectedAtleta.documentoPdfUrl && userRole === 'COORDENADOR' && (
                <Botao titulo="Remover" icone={faTrashAlt} variante="contorno" pequeno onPress={() => handleDeleteMainPdf(selectedAtleta.id)} />
              )}
            </View>
          </>
        )}
      </Janela>

      <Janela visivel={foto !== null} titulo={foto?.nome ?? ''} onFechar={() => setFoto(null)} fecharFora>
        {foto && <Image source={{ uri: foto.uri }} style={styles.fotoGrande} resizeMode="contain" alt={`Foto de ${foto.nome}`} />}
      </Janela>
    </>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', gap: 14, paddingRight: 8 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chave: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  fotoGrande: { width: '100%', aspectRatio: 1 },
});
