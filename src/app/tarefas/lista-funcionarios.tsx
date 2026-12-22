import { faAddressCard, faEnvelope, faPen, faPhone, faTrashAlt, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { router } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { TelaLista } from '@/components/layout';
import { Botao, BotaoIcone, Busca, Campo, Cartao, Grade, Info, Iniciais, Janela, Selo, Texto, Vazio } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { COLORS } from '@/constants/theme';
import { useListaFuncionarios } from '@/hooks/useListaFuncionarios';
import { useResponsive } from '@/hooks/useResponsive';
import { Funcionario } from '@/types/funcionarioTypes';
import { formatarTelefone } from '@/utils/telefone';

const CARGOS: Record<string, string> = { SUPERVISOR: 'Supervisor', COORDENADOR: 'Coordenador', TECNICO: 'Técnico' };

export default function ListaFuncionariosScreen() {
  const { isCelular } = useResponsive();
  const {
    flatListRef,
    filteredData,
    selectedFuncionario,
    editForm,
    loading,
    editLoading,
    searchTerm,
    focusIndex,
    podeGerenciar,
    setSearchTerm,
    setEditForm,
    closeModal,
    fetchFuncionarios,
    handleEditFuncionario,
    handleSaveEdit,
    handleDelete,
  } = useListaFuncionarios(isCelular ? 1 : 2);

  const campo = (nome: 'nome' | 'email' | 'cpf' | 'telefone' | 'dataNascimento') => ({
    value: editForm[nome] ?? '',
    onChangeText: (texto: string) => setEditForm({ ...editForm, [nome]: texto }),
  });

  const renderFuncionario = (item: Funcionario, index: number) => (
    <Pressable onPress={() => handleEditFuncionario(item)} accessibilityLabel={`Funcionário ${item.nome}. Abrir ficha.`}>
      <Cartao style={[styles.cartao, Platform.OS === 'web' && focusIndex === index && { borderColor: COLORS.azulVivo }]}>
        <Iniciais nome={item.nome} tamanho={56} />
        <View style={{ flex: 1, gap: 6 }}>
          <Texto variante="item" numberOfLines={1}>
            {item.nome}
          </Texto>
          <Selo texto={CARGOS[item.role] ?? item.role} tom={item.role === 'SUPERVISOR' ? 'dourado' : 'azul'} />
          <Info icone={faEnvelope}>{item.email}</Info>
          <Info icone={faPhone}>{item.telefone ? formatarTelefone(item.telefone) : 'Não informado'}</Info>
        </View>
        {podeGerenciar(item) && (
          <View>
            <BotaoIcone icone={faPen} rotulo={`Editar ${item.nome}`} onPress={() => handleEditFuncionario(item)} />
            <BotaoIcone icone={faTrashAlt} rotulo={`Excluir ${item.nome}`} cor={COLORS.perigo} onPress={() => handleDelete(item.id)} />
          </View>
        )}
      </Cartao>
    </Pressable>
  );

  return (
    <>
      <TelaLista
        titulo="Funcionários"
        descricao={loading ? undefined : `${filteredData.length} na equipe`}
        acao={<Botao titulo="Cadastrar funcionário" icone={faUserPlus} onPress={() => router.navigate(ROUTES.cadastro.funcionario)} />}
        topo={<Busca placeholder="Buscar funcionário por nome..." value={searchTerm} onChangeText={setSearchTerm} />}
        listRef={flatListRef}
        dados={filteredData}
        chave={(item) => item.uniqueId}
        renderItem={renderFuncionario}
        carregando={loading}
        onAtualizar={fetchFuncionarios}
        vazio={
          <Vazio
            icone={faAddressCard}
            titulo={searchTerm ? 'Ninguém com esse nome' : 'Nenhum funcionário encontrado'}
            acao={searchTerm ? undefined : { titulo: 'Atualizar lista', onPress: fetchFuncionarios }}
          />
        }
      />

      <Janela
        visivel={selectedFuncionario !== null}
        titulo="Editar funcionário"
        onFechar={closeModal}
        largura={680}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={closeModal} disabled={editLoading} />
            <Botao titulo="Salvar" onPress={handleSaveEdit} carregando={editLoading} />
          </>
        }
      >
        <Grade>
          <Campo label="Nome" placeholder="Nome completo" {...campo('nome')} obrigatorio />
          <Campo label="Email" placeholder="email@example.com" keyboardType="email-address" autoCapitalize="none" {...campo('email')} obrigatorio />
          <Campo label="Data de nascimento" placeholder="DD/MM/AAAA" mascara="data" {...campo('dataNascimento')} />
          <Campo label="CPF" placeholder="000.000.000-00" mascara="cpf" {...campo('cpf')} />
          <Campo label="Telefone" placeholder="(XX) XXXXX-XXXX" mascara="telefone" {...campo('telefone')} />
          <Campo label="Cargo" value={CARGOS[editForm.role ?? ''] ?? ''} editable={false} />
        </Grade>
      </Janela>
    </>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', gap: 14, paddingRight: 8 },
});
