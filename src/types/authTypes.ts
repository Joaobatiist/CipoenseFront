import { JwtPayload } from 'jwt-decode';

export type UserRole = 'ATLETA' | 'TECNICO' | 'COORDENADOR' | 'SUPERVISOR';

/** Conteúdo do JWT emitido pelo back-end. */
export interface TokenPayload extends JwtPayload {
  userId: string;
  userName: string;
  userType: UserRole;
  roles: UserRole[];
}

export interface Sessao {
  userId: string;
  userName: string;
  userRole: UserRole;
}

export interface LoginCredentials {
  email: string;
  senha: string;
}
