import { UserRole } from './authTypes';

export interface Funcionario {
  id: string;
  nome: string;
  email: string;
  dataNascimento: string | null; // yyyy-MM-dd; null para o técnico
  cpf: string | null; // null para o técnico
  telefone: string | null;
  role: UserRole;
  uniqueId: string;
}

export type FuncionarioForm = Omit<Funcionario, 'id' | 'uniqueId'>;
