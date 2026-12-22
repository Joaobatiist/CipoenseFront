import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { useCallback, useState } from 'react';
import { documentoService } from '@/services/documentoService';
import { Documento, DocumentoForm } from '@/types/documentoTypes';
import { salvarArquivo } from '@/utils/arquivo';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';

const FORM_VAZIO: DocumentoForm = { descricao: '', nomeArquivo: '', arquivo: null };

/** Na web o seletor já devolve o File; no celular, só o caminho. */
const paraUpload = (asset: DocumentPicker.DocumentPickerAsset) =>
  asset.file ?? { uri: asset.uri, name: asset.name, type: asset.mimeType || 'application/pdf' };

export function useDocumentos() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedDocumento, setSelectedDocumento] = useState<Documento | null>(null); // null = novo documento
  const [form, setForm] = useState<DocumentoForm>(FORM_VAZIO);

  const fetchDocumentos = useCallback(async () => {
    setLoading(true);
    try {
      setDocumentos(await documentoService.fetchDocumentos());
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os documentos.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDocumentos();
    }, [fetchDocumentos])
  );

  const handleOpenModal = useCallback((documento: Documento | null = null) => {
    setSelectedDocumento(documento);
    setForm(documento ? { descricao: documento.descricao, nomeArquivo: documento.nomeArquivo, arquivo: null } : FORM_VAZIO);
    setModalVisible(true);
  }, []);

  const handlePickDocument = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      const arquivo = result.assets?.[0];
      if (!arquivo) return;
      setForm((prev) => ({ ...prev, arquivo, nomeArquivo: arquivo.name }));
    } catch {
      avisar.erro('Falha ao selecionar o arquivo PDF.');
    }
  }, []);

  const handleSaveDocumento = useCallback(async () => {
    const descricao = form.descricao.trim();
    if (!descricao) {
      avisar.atencao('A descrição do documento é obrigatória.');
      return;
    }
    if (!selectedDocumento && !form.arquivo) {
      avisar.atencao('Selecione um arquivo PDF para criar o documento.');
      return;
    }

    setIsSaving(true);
    try {
      if (selectedDocumento) {
        const arquivo = form.arquivo ? paraUpload(form.arquivo) : null;
        await documentoService.updateDocumento(selectedDocumento.id, descricao, arquivo);
        avisar.sucesso('Documento atualizado com sucesso!');
      } else {
        await documentoService.createDocumento(descricao, paraUpload(form.arquivo!));
        avisar.sucesso('Documento criado com sucesso!');
      }
      setModalVisible(false);
      await fetchDocumentos();
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível salvar o documento.'));
    } finally {
      setIsSaving(false);
    }
  }, [form, selectedDocumento, fetchDocumentos]);

  const handleDeleteDocumento = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir documento?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await documentoService.deleteDocumento(id);
          setDocumentos((prev) => prev.filter((documento) => documento.id !== id));
          avisar.sucesso('Documento excluído com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível excluir o documento.'));
        }
      });
    },
    []
  );

  const handleDownload = useCallback(async (documento: Documento) => {
    try {
      salvarArquivo(await documentoService.baixarDocumento(documento.id), documento.nomeArquivo || 'documento.pdf');
    } catch {
      avisar.erro('Não foi possível baixar o documento.');
    }
  }, []);

  return {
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
  };
}
