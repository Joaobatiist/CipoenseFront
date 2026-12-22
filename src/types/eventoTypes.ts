export interface Evento {
  id: string;
  data: string; // yyyy-MM-dd
  descricao: string;
  professor: string;
  local: string;
  horario: string;
  subDivisao: string | null;
}

export type EventoForm = Omit<Evento, 'id'>;
