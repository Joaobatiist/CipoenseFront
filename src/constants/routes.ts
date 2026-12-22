import { UserRole } from '@/types/authTypes';

/** Cada rota é um arquivo em src/app: renomeou lá, atualize aqui. */
export const ROUTES = {
  inicio: '/',
  login: '/login',
  atleta: {
    inicio: '/atletas/atleta',
    perfil: '/atletas/perfil',
  },
  dashboard: '/administrador/dashboard',
  cadastro: {
    atleta: '/cadastro/atleta',
    funcionario: '/cadastro/funcionario',
  },
  tarefas: {
    analiseIa: '/tarefas/analise-ia',
    avaliacaoGeral: '/tarefas/avaliacao-geral',
    controleEstoque: '/tarefas/controle-estoque',
    documentos: '/tarefas/documentos',
    listaAtletas: '/tarefas/lista-atletas',
    listaFuncionarios: '/tarefas/lista-funcionarios',
    listaPresenca: '/tarefas/lista-presenca',
    realizarRelatorios: '/tarefas/realizar-relatorios',
  },
} as const;

export const GESTAO: UserRole[] = ['SUPERVISOR', 'COORDENADOR'];
export const EQUIPE: UserRole[] = [...GESTAO, 'TECNICO'];

/** Telas que o técnico não abre. O menu e o RotaProtegida usam esta lista. */
export const ROTAS_GESTAO: string[] = [
  ROUTES.cadastro.atleta,
  ROUTES.cadastro.funcionario,
  ROUTES.tarefas.controleEstoque,
  ROUTES.tarefas.documentos,
  ROUTES.tarefas.listaAtletas,
  ROUTES.tarefas.listaFuncionarios,
];

export const rotaInicial = (role: UserRole) => (role === 'ATLETA' ? ROUTES.atleta.inicio : ROUTES.dashboard);
