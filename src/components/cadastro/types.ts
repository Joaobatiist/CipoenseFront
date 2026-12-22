import { UserRole } from '@/types/authTypes';

/** Tudo como digitado na tela; a conversão acontece no envio. */
export interface CadastroAtletaData {
  nome: string;
  email: string;
  senha: string;
  dataNascimento: string;
  cpf: string;
  subDivisao: string | null;
  posicao: string | null;
  isencao: boolean;
  massa: string;
  altura: string;
  tipoSanguineo: string;
  alergias: string;
  problemaDeSaude: string;
  endereco: string;
  escola: string;
  contatoEscola: string;
  anoEscolar: string;
  horarioDeAula: string;
  responsavel: {
    nome: string;
    telefone: string;
    contatoExtra: string;
    email: string;
    cpf: string;
  };
}

export interface CadastroFuncionarioData {
  nome: string;
  email: string;
  senha: string;
  dataNascimento: string;
  cpf: string;
  telefone: string;
  role: UserRole | null;
}

export type { DropdownItem } from '@/constants/atleta';

export type CadastroType = 'atleta' | 'funcionario';

export interface CadastroFormProps {
  type: CadastroType;
}
