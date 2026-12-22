import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { useCallback, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { arquivoService } from '@/services/arquivoService';
import { atletaService } from '@/services/atletaService';
import { AtletaProfile, AtletaUpdate } from '@/types/atletaTypes';
import { ArquivoMobile, escolherArquivoWeb, salvarArquivo } from '@/utils/arquivo';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';
import { useListaTeclado } from './useListaTeclado';

/** Só os campos que o formulário de edição mostra. */
const paraForm = (atleta: AtletaProfile): AtletaUpdate => ({
  nome: atleta.nome,
  email: atleta.email,
  dataNascimento: atleta.dataNascimento,
  cpf: atleta.cpf,
  endereco: atleta.endereco,
  subDivisao: atleta.subDivisao,
  posicao: atleta.posicao,
  isAptoParaJogar: atleta.isAptoParaJogar,
  nomeResponsavel: atleta.nomeResponsavel,
  contatoResponsavel: atleta.contatoResponsavel,
  contatoExtra: atleta.contatoExtra,
  tipoSanguineo: atleta.tipoSanguineo,
  alergias: atleta.alergias,
  problemaDeSaude: atleta.problemaDeSaude,
  escola: atleta.escola,
  contatoEscola: atleta.contatoEscola,
  anoEscolar: atleta.anoEscolar,
  horarioDeAula: atleta.horarioDeAula,
});

async function escolherPdf(): Promise<File | ArquivoMobile | null> {
  if (Platform.OS === 'web') return escolherArquivoWeb('application/pdf');
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
  const asset = result.assets?.[0];
  return asset ? { uri: asset.uri, name: asset.name || 'documento.pdf', type: 'application/pdf' } : null;
}

/** colunas: quantas a lista mostra lado a lado, para as setas do teclado. */
export function useListaAtletas(colunas: number) {
  const [atletas, setAtletas] = useState<AtletaProfile[]>([]);
  const [selectedAtleta, setSelectedAtleta] = useState<AtletaProfile | null>(null); // aberto no modal
  const [editForm, setEditForm] = useState<AtletaUpdate>({});
  const [loading, setLoading] = useState(true);
  const [editLoading, setEditLoading] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    const busca = searchTerm.toLowerCase().trim();
    return atletas.filter((atleta) => atleta.nome.toLowerCase().includes(busca));
  }, [atletas, searchTerm]);

  const fetchAtletas = useCallback(async () => {
    setLoading(true);
    try {
      setAtletas(await atletaService.fetchAtletas());
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível carregar a lista de atletas.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAtletas();
    }, [fetchAtletas])
  );

  const handleEditAtleta = useCallback((atleta: AtletaProfile) => {
    setSelectedAtleta(atleta);
    setEditForm(paraForm(atleta));
  }, []);

  const closeModal = useCallback(() => setSelectedAtleta(null), []);

  const { flatListRef, focusIndex } = useListaTeclado(filteredData, selectedAtleta !== null, handleEditAtleta, closeModal, colunas);

  const handleSaveEdit = useCallback(async () => {
    if (!selectedAtleta) return;
    if (!editForm.nome?.trim() || !editForm.email?.trim()) {
      avisar.atencao('Nome e email são obrigatórios.');
      return;
    }
    setEditLoading(true);
    try {
      await atletaService.updateAtleta(selectedAtleta.id, editForm);
      avisar.sucesso('Perfil do atleta atualizado com sucesso!');
      closeModal();
      await fetchAtletas();
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível atualizar o perfil do atleta.'));
    } finally {
      setEditLoading(false);
    }
  }, [selectedAtleta, editForm, closeModal, fetchAtletas]);

  const handleInativarAtleta = useCallback(
    (id: string) => {
      const opcoes = {
        titulo: 'Inativar atleta?',
        mensagem: 'O atleta sai das listas e perde o acesso, mas o histórico é mantido.',
        botao: 'Inativar',
      };
      confirmar(opcoes, async () => {
        try {
          await atletaService.inativarAtleta(id);
          setAtletas((prev) => prev.filter((atleta) => atleta.id !== id));
          avisar.sucesso('Atleta inativado com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível inativar o atleta.'));
        }
      });
    },
    []
  );

  // --- PDF principal ---

  const atualizarPdf = useCallback((id: string, documentoPdfUrl: string | null) => {
    setAtletas((prev) => prev.map((atleta) => (atleta.id === id ? { ...atleta, documentoPdfUrl } : atleta)));
    setSelectedAtleta((atual) => (atual?.id === id ? { ...atual, documentoPdfUrl } : atual));
  }, []);

  const handleDownloadPdf = useCallback(async (atleta: AtletaProfile) => {
    if (!atleta.documentoPdfUrl) return;
    try {
      salvarArquivo(await arquivoService.baixar(atleta.documentoPdfUrl), `documento_${atleta.nome}.pdf`);
    } catch {
      avisar.erro('Não foi possível baixar o documento.');
    }
  }, []);

  const handlePdfUpload = useCallback(
    async (id: string) => {
      try {
        const arquivo = await escolherPdf();
        if (!arquivo) return;
        setUploadingPdf(true);
        const { url } = await atletaService.uploadPdf(id, arquivo);
        atualizarPdf(id, url);
        avisar.sucesso('Documento PDF enviado com sucesso!');
      } catch (error) {
        avisar.erro(mensagemDeErro(error, 'Não foi possível enviar o documento PDF.'));
      } finally {
        setUploadingPdf(false);
      }
    },
    [atualizarPdf]
  );

  const handleDeleteMainPdf = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Remover PDF?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Remover' };
      confirmar(opcoes, async () => {
        try {
          await atletaService.deleteMainPdf(id);
          atualizarPdf(id, null);
          avisar.sucesso('Documento PDF removido com sucesso.');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível remover o documento PDF.'));
        }
      });
    },
    [atualizarPdf]
  );

  return {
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
  };
}
