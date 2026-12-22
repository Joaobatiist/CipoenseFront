import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { funcionarioService } from '@/services/funcionarioService';
import { Funcionario, FuncionarioForm } from '@/types/funcionarioTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';
import { paraDataBr, paraDataIso } from '@/utils/data';
import { useAuth } from './useAuth';
import { useListaTeclado } from './useListaTeclado';

/** colunas: quantas a lista mostra lado a lado, para as setas do teclado. */
export function useListaFuncionarios(colunas: number) {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [selectedFuncionario, setSelectedFuncionario] = useState<Funcionario | null>(null); // aberto no modal
  const [editForm, setEditForm] = useState<Partial<FuncionarioForm>>({}); // dataNascimento em dd/MM/yyyy
  const [loading, setLoading] = useState(true);
  const [editLoading, setEditLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { userRole } = useAuth();

  /** Só um supervisor altera ou exclui outro supervisor. */
  const podeGerenciar = useCallback(
    (funcionario: Funcionario) => funcionario.role !== 'SUPERVISOR' || userRole === 'SUPERVISOR',
    [userRole]
  );

  const filteredData = useMemo(() => {
    const busca = searchTerm.toLowerCase().trim();
    return funcionarios.filter((funcionario) => funcionario.nome.toLowerCase().includes(busca));
  }, [funcionarios, searchTerm]);

  const fetchFuncionarios = useCallback(async () => {
    setLoading(true);
    try {
      setFuncionarios(await funcionarioService.fetchFuncionarios());
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível carregar a lista de funcionários.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchFuncionarios();
    }, [fetchFuncionarios])
  );

  const handleEditFuncionario = useCallback(
    (funcionario: Funcionario) => {
      if (!podeGerenciar(funcionario)) {
        avisar.info('Só um supervisor altera os dados de outro supervisor.');
        return;
      }
      const { nome, email, cpf, telefone, role, dataNascimento } = funcionario;
      setSelectedFuncionario(funcionario);
      setEditForm({ nome, email, cpf, telefone, role, dataNascimento: paraDataBr(dataNascimento) });
    },
    [podeGerenciar]
  );

  const closeModal = useCallback(() => setSelectedFuncionario(null), []);

  const { flatListRef, focusIndex } = useListaTeclado(
    filteredData,
    selectedFuncionario !== null,
    handleEditFuncionario,
    closeModal, colunas
  );

  const handleSaveEdit = useCallback(async () => {
    if (!selectedFuncionario) return;
    if (!editForm.nome?.trim() || !editForm.email?.trim()) {
      avisar.atencao('Nome e email são obrigatórios.');
      return;
    }
    const dataNascimento = editForm.dataNascimento ? paraDataIso(editForm.dataNascimento) : null;
    if (editForm.dataNascimento && !dataNascimento) {
      avisar.atencao('Data de nascimento inválida. Use DD/MM/AAAA.');
      return;
    }
    setEditLoading(true);
    try {
      await funcionarioService.updateFuncionario(selectedFuncionario.id, {
        ...(editForm as FuncionarioForm),
        dataNascimento,
      });
      avisar.sucesso('Perfil do funcionário atualizado com sucesso!');
      closeModal();
      await fetchFuncionarios();
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível atualizar o perfil do funcionário.'));
    } finally {
      setEditLoading(false);
    }
  }, [selectedFuncionario, editForm, closeModal, fetchFuncionarios]);

  const handleDelete = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir funcionário?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await funcionarioService.deleteFuncionario(id);
          setFuncionarios((prev) => prev.filter((funcionario) => funcionario.id !== id));
          avisar.sucesso('Funcionário excluído com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível excluir o funcionário.'));
        }
      });
    },
    []
  );

  return {
    flatListRef,
    filteredData,
    selectedFuncionario,
    editForm,
    loading,
    editLoading,
    searchTerm,
    focusIndex,
    podeGerenciar,
    setSearchTerm,
    setEditForm,
    closeModal,
    fetchFuncionarios,
    handleEditFuncionario,
    handleSaveEdit,
    handleDelete,
  };
}
