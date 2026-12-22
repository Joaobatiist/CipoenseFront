import { useCallback, useEffect, useMemo, useState } from 'react';
import { comunicadoService } from '@/services/comunicadoService';
import { Comunicado, ComunicadoForm, Participante } from '@/types/comunicadoTypes';
import { avisar, confirmar, mensagemDeErro } from '@/utils/aviso';

const FORM_VAZIO: ComunicadoForm = { assunto: '', mensagem: '', destinatarios: [] };

export function useComunicados() {
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);
  const [usuarios, setUsuarios] = useState<Participante[]>([]);
  const [form, setForm] = useState<ComunicadoForm>(FORM_VAZIO);
  const [formAberto, setFormAberto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    comunicadoService
      .fetchComunicados()
      .then(setComunicados)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os comunicados.')))
      .finally(() => setCarregando(false));
    comunicadoService
      .fetchDestinatarios()
      .then(setUsuarios)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os destinatários.')));
  }, []);

  const usuariosDisponiveis = useMemo(() => {
    const busca = searchTerm.toLowerCase().trim();
    const escolhidos = new Set(form.destinatarios.map((d) => d.id));
    return usuarios.filter((u) => !escolhidos.has(u.id) && u.nome.toLowerCase().includes(busca));
  }, [usuarios, searchTerm, form.destinatarios]);

  const abrirForm = useCallback((comunicado?: Comunicado) => {
    setEditingId(comunicado?.id ?? null);
    setForm(
      comunicado
        ? { assunto: comunicado.assunto, mensagem: comunicado.mensagem, destinatarios: comunicado.destinatarios }
        : FORM_VAZIO
    );
    setSearchTerm('');
    setFormAberto(true);
  }, []);

  const fecharForm = useCallback(() => {
    setFormAberto(false);
    setEditingId(null);
    setForm(FORM_VAZIO);
    setSearchTerm('');
  }, []);

  const adicionarDestinatario = useCallback((usuario: Participante) => {
    setForm((prev) => ({ ...prev, destinatarios: [...prev.destinatarios, usuario] }));
  }, []);

  const removerDestinatario = useCallback((id: string) => {
    setForm((prev) => ({ ...prev, destinatarios: prev.destinatarios.filter((d) => d.id !== id) }));
  }, []);

  const salvar = useCallback(async () => {
    if (!form.assunto.trim() || !form.mensagem.trim() || form.destinatarios.length === 0) {
      avisar.atencao('Preencha todos os campos obrigatórios e selecione pelo menos um destinatário.');
      return;
    }
    setSalvando(true);
    try {
      if (editingId) {
        const atualizado = await comunicadoService.updateComunicado(editingId, form);
        setComunicados((prev) => prev.map((c) => (c.id === editingId ? atualizado : c)));
        avisar.sucesso('Comunicado atualizado com sucesso!');
      } else {
        const criado = await comunicadoService.createComunicado(form);
        setComunicados((prev) => [criado, ...prev]); // a lista vem do mais novo para o mais antigo
        avisar.sucesso('Comunicado enviado com sucesso!');
      }
      fecharForm();
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível salvar o comunicado.'));
    } finally {
      setSalvando(false);
    }
  }, [form, editingId, fecharForm]);

  const excluir = useCallback(
    (id: string) => {
      const opcoes = {
        titulo: 'Excluir comunicado?',
        mensagem: 'O comunicado será apagado para todos os destinatários.',
        botao: 'Excluir',
      };
      confirmar(opcoes, async () => {
        try {
          await comunicadoService.deleteComunicado(id);
          setComunicados((prev) => prev.filter((c) => c.id !== id));
          avisar.sucesso('Comunicado excluído com sucesso!');
        } catch (error) {
          avisar.erro(mensagemDeErro(error, 'Não foi possível excluir o comunicado.'));
        }
      });
    },
    []
  );

  const ocultar = useCallback(async (id: string) => {
    try {
      await comunicadoService.ocultarComunicado(id);
      setComunicados((prev) => prev.filter((c) => c.id !== id));
      avisar.info('Comunicado oculto. Ele não aparece mais na sua lista.');
    } catch (error) {
      avisar.erro(mensagemDeErro(error, 'Não foi possível ocultar o comunicado.'));
    }
  }, []);

  return {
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
  };
}
