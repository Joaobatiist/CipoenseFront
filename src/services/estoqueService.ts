import { ItemEstoque } from '@/types/estoqueTypes';
import { api } from './api';

export const estoqueService = {
  fetchItens: async (): Promise<ItemEstoque[]> => (await api.get<ItemEstoque[]>('/api/estoque')).data,

  createItem: async (dados: Omit<ItemEstoque, 'id'>): Promise<ItemEstoque> =>
    (await api.post<ItemEstoque>('/api/estoque', dados)).data,

  updateItem: async (id: string, dados: Omit<ItemEstoque, 'id'>): Promise<ItemEstoque> =>
    (await api.put<ItemEstoque>(`/api/estoque/${id}`, dados)).data,

  deleteItem: async (id: string): Promise<void> => {
    await api.delete(`/api/estoque/${id}`);
  },
};
