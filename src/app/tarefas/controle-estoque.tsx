import { faBoxes, faPlus } from '@fortawesome/free-solid-svg-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TelaLista } from '@/components/layout';
import { Botao, Campo, Cartao, Grade, Janela, Texto, Vazio } from '@/components/ui';
import { BORDER_RADIUS, COLORS, FONTES } from '@/constants/theme';
import { useControleEstoque } from '@/hooks/useControleEstoque';
import { ItemEstoque } from '@/types/estoqueTypes';
import { paraDataIso } from '@/utils/data';

export default function ControleEstoqueScreen() {
  const { items, carregando, form, setForm, salvando, fetchItens, handleSaveItem, handleCancelEdit } = useControleEstoque();
  const [aberto, setAberto] = useState(false);

  // Do mais recente para o mais antigo
  const ordenados = useMemo(() => {
    const chave = (item: ItemEstoque) => paraDataIso(item.data ?? '') ?? '';
    return [...items].sort((a, b) => chave(b).localeCompare(chave(a)));
  }, [items]);

  const fechar = () => {
    setAberto(false);
    handleCancelEdit();
  };
  const salvar = async () => {
    if (await handleSaveItem()) setAberto(false);
  };

  return (
    <>
      <TelaLista
        titulo="Estoque"
        descricao="Material do clube, do registro mais novo ao mais antigo."
        acao={<Botao titulo="Adicionar item" icone={faPlus} onPress={() => setAberto(true)} />}
        dados={ordenados}
        chave={(item) => item.id}
        carregando={carregando}
        onAtualizar={fetchItens}
        vazio={<Vazio icone={faBoxes} titulo="Nenhum item cadastrado" texto="Registre bolas, uniformes e outros materiais." />}
        renderItem={(item) => (
          <Cartao style={styles.cartao}>
            <View style={styles.quantidade}>
              <Texto style={styles.numero} cor={COLORS.azul} adjustsFontSizeToFit numberOfLines={1} accessibilityLabel={`Quantidade: ${item.quantidade}`}>
                {item.quantidade}
              </Texto>
            </View>
            <View style={{ flex: 1 }}>
              <Texto variante="item">{item.nome}</Texto>
              <Texto variante="detalhe">{item.justificativa}</Texto>
              <Texto variante="detalhe">{item.data}</Texto>
            </View>
          </Cartao>
        )}
      />
      <Janela
        visivel={aberto}
        titulo="Novo item"
        onFechar={fechar}
        rodape={
          <>
            <Botao titulo="Cancelar" variante="contorno" onPress={fechar} disabled={salvando} />
            <Botao titulo="Salvar item" onPress={salvar} carregando={salvando} />
          </>
        }
      >
        <Campo label="Nome do item" placeholder="Nome do Item" value={form.nome} onChangeText={(nome) => setForm({ ...form, nome })} obrigatorio />
        <Grade>
          <Campo
            label="Quantidade"
            placeholder="Ex: 10"
            keyboardType="numeric"
            value={form.quantidade}
            onChangeText={(texto) => setForm({ ...form, quantidade: texto.replace(/[^0-9]/g, '') })}
            obrigatorio
          />
          <Campo label="Data" placeholder="DD/MM/AAAA" mascara="data" value={form.data} onChangeText={(data) => setForm({ ...form, data })} obrigatorio />
        </Grade>
        <Campo
          label="Justificativa"
          placeholder="Justificativa"
          value={form.justificativa}
          onChangeText={(justificativa) => setForm({ ...form, justificativa })}
          obrigatorio
        />
      </Janela>
    </>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  quantidade: {
    minWidth: 64,
    height: 64,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.azulSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numero: { fontFamily: FONTES.titulo, fontSize: 30, lineHeight: 36 },
});
