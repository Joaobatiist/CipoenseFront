import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAddressCard,
  faBoxes,
  faCalendarAlt,
  faChartLine,
  faClipboardCheck,
  faFilePdf,
  faHome,
  faRobot,
  faStar,
  faUser,
  faUserPlus,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { UserRole } from '@/types/authTypes';
import { GESTAO, ROTAS_GESTAO, ROUTES } from './routes';

export interface ItemMenu {
  titulo: string;
  /** Nome curto, para a barra de baixo do celular. */
  curto?: string;
  icone: IconDefinition;
  rota: string;
}

interface GrupoMenu {
  titulo: string;
  itens: ItemMenu[];
}

const { atleta, cadastro, dashboard, tarefas } = ROUTES;

const MENU_ATLETA: GrupoMenu[] = [
  {
    titulo: 'Minha área',
    itens: [
      { titulo: 'Início', icone: faHome, rota: atleta.inicio },
      { titulo: 'Meu Perfil', icone: faUser, rota: atleta.perfil },
    ],
  },
];

const MENU_EQUIPE: GrupoMenu[] = [
  {
    titulo: 'Dia a dia',
    itens: [
      { titulo: 'Agenda e Comunicados', curto: 'Início', icone: faCalendarAlt, rota: dashboard },
      { titulo: 'Lista de Presença', curto: 'Presença', icone: faClipboardCheck, rota: tarefas.listaPresenca },
    ],
  },
  {
    titulo: 'Desempenho',
    itens: [
      { titulo: 'Avaliação de Desempenho', curto: 'Avaliar', icone: faStar, rota: tarefas.realizarRelatorios },
      { titulo: 'Relatório de Desempenho', curto: 'Relatórios', icone: faChartLine, rota: tarefas.avaliacaoGeral },
      { titulo: 'Análise IA', icone: faRobot, rota: tarefas.analiseIa },
    ],
  },
  {
    titulo: 'Pessoas',
    itens: [
      { titulo: 'Lista de Atletas', curto: 'Atletas', icone: faUsers, rota: tarefas.listaAtletas },
      { titulo: 'Cadastrar Atleta', icone: faUserPlus, rota: cadastro.atleta },
      { titulo: 'Lista de Funcionários', icone: faAddressCard, rota: tarefas.listaFuncionarios },
      { titulo: 'Cadastrar Funcionário', icone: faUserPlus, rota: cadastro.funcionario },
    ],
  },
  {
    titulo: 'Clube',
    itens: [
      { titulo: 'Documentos', icone: faFilePdf, rota: tarefas.documentos },
      { titulo: 'Estoque', icone: faBoxes, rota: tarefas.controleEstoque },
    ],
  },
];

/** Só o que o cargo pode abrir. Grupo sem item não aparece. */
export function menuDoCargo(role: UserRole): GrupoMenu[] {
  if (role === 'ATLETA') return MENU_ATLETA;
  return MENU_EQUIPE.map((grupo) => ({
    ...grupo,
    itens: grupo.itens.filter(({ rota }) => GESTAO.includes(role) || !ROTAS_GESTAO.includes(rota)),
  })).filter(({ itens }) => itens.length > 0);
}

/** Atalhos da barra de baixo, no celular. */
export function atalhosDoCargo(role: UserRole): ItemMenu[] {
  const rotas: string[] =
    role === 'ATLETA'
      ? [atleta.inicio, atleta.perfil]
      : [
          dashboard,
          tarefas.listaPresenca,
          GESTAO.includes(role) ? tarefas.listaAtletas : tarefas.realizarRelatorios,
          tarefas.avaliacaoGeral,
        ];
  const itens = menuDoCargo(role).flatMap((grupo) => grupo.itens);
  return rotas.flatMap((rota) => itens.find((item) => item.rota === rota) ?? []);
}
