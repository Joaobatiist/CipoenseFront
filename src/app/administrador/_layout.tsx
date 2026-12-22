import { RotaProtegida } from '@/components/RotaProtegida';
import { EQUIPE } from '@/constants/routes';

export default function AdministradorLayout() {
  return <RotaProtegida roles={EQUIPE} />;
}
