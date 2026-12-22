export interface DocumentoAtleta {
  id: string;
  nome: string;
  url: string;
  tipo: string;
}

/**
 * Ficha do atleta (AtletaProfileResponse no back-end).
 * O técnico recebe null em cpf, endereco, isencao e documentos.
 */
export interface AtletaProfile {
  id: string;
  matricula: number;
  nome: string;
  email: string;
  dataNascimento: string | null; // dd/MM/yyyy
  cpf: string | null;
  endereco: string | null;
  foto: string | null; // imagem pronta para exibir; só vem ao buscar um atleta
  fotoUrl: string | null; // baixar com o token: use FotoAtleta

  subDivisao: string | null;
  posicao: string | null;
  isAptoParaJogar: boolean | null;
  isencao: boolean | null;

  nomeResponsavel: string | null;
  contatoResponsavel: string | null;
  contatoExtra: string | null;

  massa: number | null;
  altura: number | null;
  tipoSanguineo: string | null;
  alergias: string | null;
  problemaDeSaude: string | null;

  escola: string | null;
  contatoEscola: string | null;
  anoEscolar: string | null;
  horarioDeAula: string | null;

  documentoPdfUrl: string | null; // baixar com o token
  documentos: DocumentoAtleta[] | null;
}

/** Campo ausente fica como está no back-end. */
export type AtletaUpdate = Partial<
  Omit<AtletaProfile, 'id' | 'matricula' | 'foto' | 'fotoUrl' | 'documentoPdfUrl' | 'documentos'>
>;

/** Versão curta, para seletores e filtros. */
export interface AtletaResumo {
  id: string;
  nomeCompleto: string;
  email: string;
  subDivisao: string | null;
  posicao: string | null;
}
