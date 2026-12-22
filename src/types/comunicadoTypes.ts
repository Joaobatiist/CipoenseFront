/** Quem envia ou recebe um comunicado. */
export interface Participante {
  id: string;
  nome: string;
  tipo: string;
}

export interface Comunicado {
  id: string;
  assunto: string;
  mensagem: string;
  dataEnvio: string; // dd/MM/yyyy
  destinatarios: Participante[];
  remetente: Participante | null;
}

export interface ComunicadoForm {
  assunto: string;
  mensagem: string;
  destinatarios: Participante[];
}
