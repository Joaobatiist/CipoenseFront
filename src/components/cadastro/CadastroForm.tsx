import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { Tela } from '@/components/layout';
import { Botao, Campo, Grade, Secao, Seletor, Surgir, Texto } from '@/components/ui';
import { POSICOES, SUBDIVISOES } from '@/constants/atleta';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { atletaService } from '@/services/atletaService';
import { funcionarioService } from '@/services/funcionarioService';
import { UserRole } from '@/types/authTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { paraDataIso } from '@/utils/data';
import { CadastroAtletaData, CadastroFormProps, CadastroFuncionarioData, DropdownItem } from './types';
import { paraNumero, validateAtletaData, validateFuncionarioData } from './validation';

const ISENCAO_OPTIONS: DropdownItem[] = [
  { label: 'Sim', value: 'SIM' },
  { label: 'Não', value: 'NAO' },
];

const secaoDoCampo = (campo: string) => {
  if (campo.startsWith('responsavel.')) return 'Responsável';
  if (['email', 'senha', 'role'].includes(campo)) return 'Acesso ao aplicativo';
  if (['subDivisao', 'posicao', 'massa', 'altura'].includes(campo)) return 'No time';
  return 'Dados pessoais';
};

/** Só um supervisor cadastra outro supervisor. */
const getRoleOptions = (userRole: UserRole | null): DropdownItem[] => [
  { label: 'Técnico', value: 'TECNICO' },
  { label: 'Coordenador', value: 'COORDENADOR' },
  ...(userRole === 'SUPERVISOR' ? [{ label: 'Supervisor', value: 'SUPERVISOR' }] : []),
];

export const CadastroForm: React.FC<CadastroFormProps> = ({
  type,
}) => {
  const { userRole } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);
  const posicoes = useRef<Record<string, number>>({}); // altura de cada seção na tela
  const [loading, setLoading] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({}); // por campo
  // Common fields
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [cpf, setCpf] = useState('');
  
  // Atleta specific fields
  const [subDivisao, setSubDivisao] = useState<string | null>(null);
  const [massa, setMassa] = useState('');
  const [posicao, setPosicao] = useState<string | null>(null);
  const [isencao, setIsencao] = useState<string | null>(null);
  const [tipoSanguineo, setTipoSanguineo] = useState('');
  const [alergias, setAlergias] = useState('');
  const [problemaDeSaude, setProblemaDeSaude] = useState('');
  const [horarioDeAula, setHorarioDeAula] = useState('');
  const [escola, setEscola] = useState('');
  const [contatoEscola, setContatoEscola] = useState('');
  const [anoEscolar, setAnoEscolar] = useState('');
  const [altura, setAltura] = useState('');
  const [endereco, setEndereco] = useState('');
  
  // Responsável fields
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [telefoneResponsavel, setTelefoneResponsavel] = useState('');
  const [emailResponsavel, setEmailResponsavel] = useState('');
  const [cpfResponsavel, setCpfResponsavel] = useState('');
  const [contatoExtra, setContatoExtra] = useState('');

  // Funcionário specific fields
  const [telefone, setTelefone] = useState('');
  const [role, setRole] = useState<string | null>(null);

  const handleSubmit = async () => {
    const comum = { nome, email, senha, dataNascimento, cpf };
    const atleta: CadastroAtletaData = {
      ...comum,
      subDivisao,
      posicao,
      isencao: isencao === 'SIM',
      massa,
      altura,
      tipoSanguineo,
      alergias,
      problemaDeSaude,
      endereco,
      escola,
      contatoEscola,
      anoEscolar,
      horarioDeAula,
      responsavel: {
        nome: nomeResponsavel,
        telefone: telefoneResponsavel,
        contatoExtra,
        email: emailResponsavel,
        cpf: cpfResponsavel,
      },
    };
    const funcionario: CadastroFuncionarioData = { ...comum, telefone, role: role as UserRole | null };

    const { isValid, errors } = type === 'atleta' ? validateAtletaData(atleta) : validateFuncionarioData(funcionario);
    setErros(Object.fromEntries(errors.map(({ field, message }) => [field, message])));
    if (!isValid) {
      avisar.erro(errors.length === 1 ? errors[0].message : `Confira os ${errors.length} campos em vermelho.`);
      // Leva à primeira seção com erro
      const comErro = errors.map(({ field }) => posicoes.current[secaoDoCampo(field)] ?? 0);
      scrollViewRef.current?.scrollTo({ y: Math.min(...comErro), animated: true });
      return;
    }

    setLoading(true);
    try {
      const dataIso = paraDataIso(dataNascimento);
      if (type === 'atleta') {
        await atletaService.cadastrar({
          ...atleta,
          dataNascimento: dataIso,
          massa: paraNumero(massa),
          altura: paraNumero(altura),
        });
        avisar.sucesso('Atleta cadastrado com sucesso!');
        router.navigate(ROUTES.tarefas.listaAtletas);
      } else {
        await funcionarioService.cadastrar({ ...funcionario, role: funcionario.role!, dataNascimento: dataIso });
        avisar.sucesso('Funcionário cadastrado com sucesso!');
        router.navigate(ROUTES.tarefas.listaFuncionarios);
      }
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Ocorreu um erro ao realizar o cadastro. Tente novamente.'));
    } finally {
      setLoading(false);
    }
  };

  const ehAtleta = type === 'atleta';

  return (
    <Tela
      titulo={ehAtleta ? 'Cadastrar atleta' : 'Cadastrar funcionário'}
      descricao="Os campos com * são obrigatórios."
      scrollRef={scrollViewRef}
      rodape={
        <>
          <Texto variante="detalhe" style={{ flex: 1 }} numberOfLines={2}>
            {nome}
          </Texto>
          <Botao titulo={ehAtleta ? 'Salvar atleta' : 'Salvar funcionário'} onPress={handleSubmit} carregando={loading} />
        </>
      }
    >
      <Surgir onPosicao={(y) => (posicoes.current['Dados pessoais'] = y)}>
        <Secao titulo="Dados pessoais">
          <Grade>
            <Campo label="Nome completo" placeholder="Digite o nome completo" value={nome} onChangeText={setNome} erro={erros.nome} obrigatorio />
            <Campo label="CPF" placeholder="000.000.000-00" mascara="cpf" value={cpf} onChangeText={setCpf} erro={erros.cpf} obrigatorio />
            <Campo
              label="Data de nascimento"
              placeholder="DD/MM/AAAA"
              mascara="data"
              value={dataNascimento}
              onChangeText={setDataNascimento}
              erro={erros.dataNascimento}
              obrigatorio
            />
            {ehAtleta ? (
              <Campo label="Endereço" placeholder="Endereço completo" value={endereco} onChangeText={setEndereco} />
            ) : (
              <Campo label="Telefone" placeholder="(99) 99999-9999" mascara="telefone" value={telefone} onChangeText={setTelefone} erro={erros.telefone} obrigatorio />
            )}
          </Grade>
        </Secao>
      </Surgir>

      <Surgir onPosicao={(y) => (posicoes.current['Acesso ao aplicativo'] = y)}>
        <Secao titulo="Acesso ao aplicativo" descricao="A pessoa entra com este email e esta senha.">
          <Grade>
            <Campo
              label="Email"
              placeholder="Digite o email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              erro={erros.email}
              obrigatorio
            />
            <Campo
              label="Senha"
              placeholder="Digite a senha (mín. 6 caracteres)"
              secureTextEntry
              autoComplete="new-password"
              value={senha}
              onChangeText={setSenha}
              erro={erros.senha}
              obrigatorio
            />
            {!ehAtleta && (
              <Seletor
                label="Cargo"
                placeholder="Selecione o cargo..."
                value={role}
                opcoes={getRoleOptions(userRole)}
                onChange={setRole}
                erro={erros.role}
                obrigatorio
              />
            )}
          </Grade>
        </Secao>
      </Surgir>

      {ehAtleta && (
        <>
          <Surgir onPosicao={(y) => (posicoes.current['No time'] = y)}>
            <Secao titulo="No time">
              <Grade>
                <Seletor
                  label="Subdivisão"
                  placeholder="Selecione a subdivisão..."
                  value={subDivisao}
                  opcoes={SUBDIVISOES}
                  onChange={setSubDivisao}
                  erro={erros.subDivisao}
                  obrigatorio
                />
                <Seletor
                  label="Posição"
                  placeholder="Selecione a posição..."
                  value={posicao}
                  opcoes={POSICOES}
                  onChange={setPosicao}
                  erro={erros.posicao}
                  obrigatorio
                />
                <Campo label="Massa (kg)" placeholder="Ex: 75.5" keyboardType="numeric" value={massa} onChangeText={setMassa} erro={erros.massa} obrigatorio />
                <Campo label="Altura (m)" placeholder="Ex: 1.75" keyboardType="numeric" value={altura} onChangeText={setAltura} erro={erros.altura} />
                <Seletor label="Possui isenção?" placeholder="Selecione..." value={isencao} opcoes={ISENCAO_OPTIONS} onChange={setIsencao} />
              </Grade>
            </Secao>
          </Surgir>

          <Surgir onPosicao={(y) => (posicoes.current['Responsável'] = y)}>
            <Secao titulo="Responsável">
              <Grade>
                <Campo
                  label="Nome do responsável"
                  placeholder="Digite o nome do responsável"
                  value={nomeResponsavel}
                  onChangeText={setNomeResponsavel}
                  erro={erros['responsavel.nome']}
                  obrigatorio
                />
                <Campo
                  label="CPF do responsável"
                  placeholder="000.000.000-00"
                  mascara="cpf"
                  value={cpfResponsavel}
                  onChangeText={setCpfResponsavel}
                  erro={erros['responsavel.cpf']}
                  obrigatorio
                />
                <Campo
                  label="Telefone do responsável"
                  placeholder="(99) 99999-9999"
                  mascara="telefone"
                  value={telefoneResponsavel}
                  onChangeText={setTelefoneResponsavel}
                  erro={erros['responsavel.telefone']}
                  obrigatorio
                />
                <Campo label="Segundo contato" placeholder="(99) 99999-9999" mascara="telefone" value={contatoExtra} onChangeText={setContatoExtra} />
                <Campo
                  label="Email do responsável"
                  placeholder="Digite o email do responsável"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={emailResponsavel}
                  onChangeText={setEmailResponsavel}
                  erro={erros['responsavel.email']}
                  obrigatorio
                />
              </Grade>
            </Secao>
          </Surgir>

          <Surgir>
            <Secao titulo="Escola">
              <Grade>
                <Campo label="Escola" placeholder="Nome da escola" value={escola} onChangeText={setEscola} />
                <Campo label="Ano escolar" placeholder="Ex: 8º ano" value={anoEscolar} onChangeText={setAnoEscolar} />
                <Campo label="Horário de aula" placeholder="Ex: 07:00-12:00" mascara="intervalo" value={horarioDeAula} onChangeText={setHorarioDeAula} />
                <Campo label="Contato da escola" placeholder="Telefone ou email da escola" value={contatoEscola} onChangeText={setContatoEscola} />
              </Grade>
            </Secao>
          </Surgir>

          <Surgir>
            <Secao titulo="Saúde">
              <Grade>
                <Campo label="Tipo sanguíneo" placeholder="Ex: O+, A-, etc" value={tipoSanguineo} onChangeText={setTipoSanguineo} />
                <Campo label="Alergias" placeholder="Descreva alergias, se houver" value={alergias} onChangeText={setAlergias} />
                <Campo label="Problemas de saúde" placeholder="Descreva problemas de saúde, se houver" value={problemaDeSaude} onChangeText={setProblemaDeSaude} />
              </Grade>
            </Secao>
          </Surgir>
        </>
      )}
    </Tela>
  );
};
