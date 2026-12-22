import { Funcionario, FuncionarioForm } from '@/types/funcionarioTypes';
import { api } from './api';

export const funcionarioService = {
  cadastrar: async (dados: FuncionarioForm & { senha: string }): Promise<void> => {
    await api.post('/cadastro/funcionarios', dados);
  },

  fetchFuncionarios: async (): Promise<Funcionario[]> =>
    (await api.get<Funcionario[]>('/api/funcionarios/listarfuncionarios')).data,

  updateFuncionario: async (id: string, dados: FuncionarioForm): Promise<void> => {
    await api.put(`/api/funcionarios/${id}`, dados);
  },

  deleteFuncionario: async (id: string): Promise<void> => {
    await api.delete(`/api/funcionarios/${id}`);
  },
};
