import { isAxiosError } from 'axios';
import { Alert, Platform } from 'react-native';

export type TipoAviso = 'sucesso' | 'erro' | 'atencao' | 'info';
export interface Aviso {
  id: number;
  tipo: TipoAviso;
  mensagem: string;
}
export interface Confirmacao {
  titulo: string;
  mensagem: string;
  botao: string;
}
interface Estado {
  avisos: Aviso[];
  confirmacao: (Confirmacao & { executar: () => void }) | null;
}

// Guardado fora do React para que hooks e serviços possam avisar. Quem desenha é components/ui/Avisos.
const VAZIO: Estado = { avisos: [], confirmacao: null };
let estado = VAZIO;
let proximoId = 1;
const ouvintes = new Set<() => void>();

const mudar = (novo: Partial<Estado>) => {
  estado = { ...estado, ...novo };
  ouvintes.forEach((ouvir) => ouvir());
};

export const estadoAvisos = {
  ler: () => estado,
  lerNoServidor: () => VAZIO,
  assinar: (ouvir: () => void) => {
    ouvintes.add(ouvir);
    return () => void ouvintes.delete(ouvir);
  },
};

export const fecharAviso = (id: number) => mudar({ avisos: estado.avisos.filter((aviso) => aviso.id !== id) });
export const fecharConfirmacao = () => mudar({ confirmacao: null });

const mostrar = (tipo: TipoAviso) => (mensagem: string) => {
  // O mesmo aviso vindo de várias requisições aparece uma vez só
  if (estado.avisos.some((aviso) => aviso.mensagem === mensagem)) return;
  const id = proximoId++;
  mudar({ avisos: [...estado.avisos.slice(-2), { id, tipo, mensagem }] });
  setTimeout(() => fecharAviso(id), tipo === 'sucesso' || tipo === 'info' ? 4000 : 6500);
};

export const avisar = {
  sucesso: mostrar('sucesso'),
  erro: mostrar('erro'),
  atencao: mostrar('atencao'),
  info: mostrar('info'),
};

/** Pergunta antes de excluir. No celular usa a caixa do próprio sistema. */
export function confirmar(opcoes: Confirmacao, executar: () => void) {
  if (Platform.OS === 'web') {
    mudar({ confirmacao: { ...opcoes, executar } });
    return;
  }
  Alert.alert(opcoes.titulo, opcoes.mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: opcoes.botao, style: 'destructive', onPress: executar },
  ]);
}

/** Usa a mensagem do back-end quando houver; senão, a padrão da tela. */
export function mensagemDeErro(error: unknown, padrao: string): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Não foi possível conectar ao servidor. Verifique sua conexão.';
    return error.response.data?.message || padrao;
  }
  return padrao;
}
