import { faBell, faEyeSlash, faPen, faPlus, faTimes, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Aparecer, Botao, BotaoIcone, Busca, Campo, Cartao, Esqueleto, Janela, Texto, Vazio } from '@/components/ui';
import { BORDER_RADIUS, COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useComunicados } from '@/hooks/useComunicados';
import { CartaoComunicado } from './CartaoComunicado';

/** Comunicados da equipe, dentro do dashboard. O atleta vê os dele em atletas/atleta. */
export function Comunicados() {
  const { userId, isGestao } = useAuth();
  const {
    comunicados,
    carregando,
    usuariosDisponiveis,
    form,
    setForm,
    formAberto,
    editingId,
    searchTerm,
    setSearchTerm,
    salvando,
    abrirForm,
    fecharForm,
    adicionarDestinatario,
    removerDestinatario,
    salvar,
    excluir,
    ocultar,
  } = useComunicados();

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.topo}>
        <Texto variante="secao" accessibilityRole="header">
          Comunicados
        </Texto>
        <Botao titulo="Novo comunicado" icone={faPlus} variante="suave" pequeno onPress={() => abrirForm()} />
      </View>

      {carregando ? (
        <Esqueleto linhas={2} />
      ) : comunicados.length === 0 ? (
        <Cartao>
          <Vazio icone={faBell} titulo="Nenhum comunicado ainda" texto="Os recados enviados e recebidos aparecem aqui." />
        </Cartao>
      ) : (
        comunicados.map((item, i) => {
          const enviei = item.remetente?.id === userId;
          const recebi = item.destinatarios.some((d) => d.id === userId);
          return (
            <Aparecer key={item.id} ordem={i}>
              <CartaoComunicado
                comunicado={item}
                acoes={
                  <>
                    {enviei && <BotaoIcone icone={faPen} rotulo={`Editar comunicado ${item.assunto}`} onPress={() => abrirForm(item)} />}
                    {enviei && isGestao && (
                      <BotaoIcone icone={faTrashAlt} rotulo={`Excluir comunicado ${item.assunto}`} cor={COLORS.perigo} onPress={() => excluir(item.id)} />
                    )}
                    {!enviei && recebi && (
                      <BotaoIcone icone={faEyeSlash} rotulo={`Ocultar comunicado ${item.assunto}`} onPress={() => ocultar(item.id)} />
                    )}
                  </>
                }
              />
            </Aparecer>
          );
        })
      )}

      <Janela
        visivel={formAberto}
        titulo={editingId ? 'Editar comunicado' : 'Novo comunicado'}
        onFechar={fecharForm}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={fecharForm} disabled={salvando} />
            <Botao titulo={editingId ? 'Salvar alterações' : 'Enviar'} onPress={salvar} carregando={salvando} />
          </>
        }
      >
        <Campo label="Assunto" placeholder="Digite o assunto" value={form.assunto} onChangeText={(assunto) => setForm({ ...form, assunto })} obrigatorio />
        <Campo
          label="Mensagem"
          placeholder="Digite a mensagem"
          value={form.mensagem}
          onChangeText={(mensagem) => setForm({ ...form, mensagem })}
          multiline
          obrigatorio
        />
        <View style={{ gap: 8 }}>
          <Texto variante="rotulo">
            Para quem <Texto variante="rotulo" cor={COLORS.perigo}>*</Texto>
          </Texto>
          {form.destinatarios.length > 0 && (
            <View style={styles.escolhidos}>
              {form.destinatarios.map((d) => (
                <Pressable
                  key={d.id}
                  onPress={() => removerDestinatario(d.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${d.nome}`}
                  style={styles.escolhido}
                >
                  <Texto variante="rotulo" cor={COLORS.azul}>
                    {d.nome}
                  </Texto>
                  <FontAwesomeIcon icon={faTimes} size={12} color={COLORS.azul} />
                </Pressable>
              ))}
            </View>
          )}
          <Busca placeholder="Pesquisar usuários..." value={searchTerm} onChangeText={setSearchTerm} />
          {usuariosDisponiveis.slice(0, 30).map((usuario) => (
            <Pressable
              key={usuario.id}
              onPress={() => adicionarDestinatario(usuario)}
              accessibilityRole="button"
              style={({ pressed, hovered }: any) => [styles.usuario, (pressed || hovered) && { backgroundColor: COLORS.azulSuave }]}
            >
              <Texto style={{ flex: 1 }}>{usuario.nome}</Texto>
              <Texto variante="detalhe">{usuario.tipo.charAt(0) + usuario.tipo.slice(1).toLowerCase()}</Texto>
              <FontAwesomeIcon icon={faPlus} size={14} color={COLORS.azul} />
            </Pressable>
          ))}
          {usuariosDisponiveis.length > 30 && <Texto variante="detalhe">Digite um nome para ver mais pessoas.</Texto>}
        </View>
      </Janela>
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  escolhidos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  escolhido: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.azulSuave,
  },
  usuario: { minHeight: 48, paddingHorizontal: 12, borderRadius: BORDER_RADIUS.sm, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
