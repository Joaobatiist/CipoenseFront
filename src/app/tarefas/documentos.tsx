import { faDownload, faFilePdf, faPen, faPlus, faTrashAlt, faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import moment from 'moment';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TelaLista } from '@/components/layout';
import { Botao, BotaoIcone, Campo, Cartao, Janela, Texto, Vazio } from '@/components/ui';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { useDocumentos } from '@/hooks/useDocumentos';
import { Documento } from '@/types/documentoTypes';

export default function DocumentosScreen() {
  const {
    documentos,
    loading,
    modalVisible,
    isSaving,
    selectedDocumento,
    form,
    setModalVisible,
    setForm,
    fetchDocumentos,
    handleOpenModal,
    handlePickDocument,
    handleSaveDocumento,
    handleDeleteDocumento,
    handleDownload,
  } = useDocumentos();
  const editando = selectedDocumento !== null;

  const renderDocumento = (item: Documento) => (
    <Cartao style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <View style={styles.icone}>
          <FontAwesomeIcon icon={faFilePdf} size={22} color={COLORS.perigo} />
        </View>
        <View style={{ flex: 1 }}>
          <Texto variante="item" numberOfLines={2}>
            {item.descricao}
          </Texto>
          <Texto variante="detalhe" numberOfLines={1}>
            {item.nomeArquivo}
          </Texto>
          <Texto variante="detalhe">Enviado em {moment(item.dataUpload).format('DD/MM/YYYY HH:mm')}</Texto>
        </View>
      </View>
      <View style={styles.acoes}>
        <Botao titulo="Baixar" icone={faDownload} variante="suave" pequeno onPress={() => handleDownload(item)} accessibilityLabel={`Baixar ${item.nomeArquivo}`} />
        <View style={{ flex: 1 }} />
        <BotaoIcone icone={faPen} rotulo="Editar documento" onPress={() => handleOpenModal(item)} />
        <BotaoIcone icone={faTrashAlt} rotulo="Excluir documento" cor={COLORS.perigo} onPress={() => handleDeleteDocumento(item.id)} />
      </View>
    </Cartao>
  );

  return (
    <>
      <TelaLista
        titulo="Documentos"
        descricao="Regulamentos, manuais e arquivos do clube."
        acao={<Botao titulo="Adicionar documento" icone={faPlus} onPress={() => handleOpenModal(null)} />}
        dados={documentos}
        chave={(item) => item.id}
        renderItem={renderDocumento}
        carregando={loading}
        onAtualizar={fetchDocumentos}
        vazio={<Vazio icone={faFilePdf} titulo="Nenhum documento enviado" texto="Os PDFs que você adicionar ficam guardados aqui." />}
      />
      <Janela
        visivel={modalVisible}
        titulo={editando ? 'Editar documento' : 'Novo documento'}
        onFechar={() => setModalVisible(false)}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={() => setModalVisible(false)} disabled={isSaving} />
            <Botao titulo={editando ? 'Salvar' : 'Adicionar'} onPress={handleSaveDocumento} carregando={isSaving} />
          </>
        }
      >
        <Campo
          label="Descrição"
          placeholder="Ex: Regulamento Interno, Manual do Atleta..."
          value={form.descricao}
          onChangeText={(descricao) => setForm({ ...form, descricao })}
          obrigatorio
        />
        <View style={{ gap: 8 }}>
          <Texto variante="rotulo">Arquivo PDF</Texto>
          <Texto variante="detalhe">
            {form.nomeArquivo ? `${form.arquivo ? 'Novo arquivo' : 'Arquivo atual'}: ${form.nomeArquivo}` : 'Nenhum arquivo selecionado'}
          </Texto>
          <Botao
            titulo={form.nomeArquivo ? 'Trocar PDF' : 'Selecionar PDF'}
            icone={faUpload}
            variante="contorno"
            onPress={handlePickDocument}
            disabled={isSaving}
          />
        </View>
      </Janela>
    </>
  );
}

const styles = StyleSheet.create({
  icone: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.perigoSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acoes: { flexDirection: 'row', alignItems: 'center' },
});
