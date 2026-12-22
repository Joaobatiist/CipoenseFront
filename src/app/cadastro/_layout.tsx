import { RotaProtegida } from '@/components/RotaProtegida';
import { GESTAO } from '@/constants/routes';

export default function CadastroLayout() {
  return <RotaProtegida roles={GESTAO} />;
}
