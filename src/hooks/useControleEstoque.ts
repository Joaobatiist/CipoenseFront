import { useCallback, useEffect, useState } from 'react';
import { estoqueService } from '@/services/estoqueService';
import { ItemEstoque } from '@/types/estoqueTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';
import { paraDataIso } from '@/utils/data';

const FORM_VAZIO = { nome: '', quantidade: '', justificativa: '', data: '' };

export function useControleEstoque() {
  const [items, setItems] = useState<ItemEstoque[]>([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [editingItem, setEditingItem] = useState<ItemEstoque | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const fetchItens = useCallback(async () => {
    setCarregando(true);
    try {
      setItems(await estoqueService.fetchItens());
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os itens.'));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    fetchItens();
  }, [fetchItens]);

  const handleCancelEdit = useCallback(() => {
    setEditingItem(null);
    setForm(FORM_VAZIO);
  }, []);

  const handleEditClick = useCallback((item: ItemEstoque) => {
    setEditingItem(item);
    setForm({
      nome: item.nome,
      quantidade: String(item.quantidade),
      justificativa: item.justificativa ?? '',
      data: item.data ?? '',
    });
  }, []);

  /** Devolve se salvou. */
  const handleSaveItem = useCallback(async (): Promise<boolean> => {
    if (!form.nome.trim() || !form.quantidade || !form.justificativa.trim() || !paraDataIso(form.data)) {
      avisar.atencao('Preencha nome, justificativa, data (DD/MM/AAAA) e quantidade.');
      return false;
    }
    setSalvando(true);
    try {
      const dados = { ...form, quantidade: parseInt(form.quantidade, 10) };
      if (editingItem) {
        const atualizado = await estoqueService.updateItem(editingItem.id, dados);
        setItems((prev) => prev.map((item) => (item.id === atualizado.id ? atualizado : item)));
        avisar.sucesso('Item atualizado com sucesso!');
      } else {
        const criado = await estoqueService.createItem(dados);
        setItems((prev) => [...prev, criado]);
        avisar.sucesso('Item adicionado com sucesso!');
      }
      handleCancelEdit();
      return true;
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível salvar o item.'));
      return false;
    } finally {
      setSalvando(false);
    }
  }, [form, editingItem, handleCancelEdit]);

  const handleDeleteItem = useCallback(
    (id: string) => {
      const opcoes = { titulo: 'Excluir item?', mensagem: 'Essa ação não pode ser desfeita.', botao: 'Excluir' };
      confirmar(opcoes, async () => {
        try {
          await estoqueService.deleteItem(id);
          setItems((prev) => prev.filter((item) => item.id !== id));
          avisar.sucesso('Item excluído com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível excluir o item.'));
        }
      });
    },
    []
  );

  return {
    items,
    carregando,
    fetchItens,
    form,
    setForm,
    editingItem,
    salvando,
    handleSaveItem,
    handleEditClick,
    handleCancelEdit,
    handleDeleteItem,
  };
}
