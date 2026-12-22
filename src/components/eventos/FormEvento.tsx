import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Botao, Campo, Grade, Janela, Seletor, Texto } from '@/components/ui';
import { SUBDIVISOES } from '@/constants/atleta';
import { COLORS, FONTES } from '@/constants/theme';
import { atletaService } from '@/services/atletaService';
import { AtletaResumo } from '@/types/atletaTypes';
import { Evento, EventoForm } from '@/types/eventoTypes';
import { avisar, mensagemDeErro } from '@/utils/aviso';
import { hojeIso } from '@/utils/data';

interface FormEventoProps {
  /** null = treino novo. */
  evento: Evento | null;
  userName: string;
  /** Devolve se salvou; se não, a janela continua aberta. */
  onSalvar: (dados: EventoForm) => Promise<boolean>;
  onFechar: () => void;
  salvando: boolean;
}

/** Montado só enquanto está aberto, por isso começa sempre com os valores certos. */
export function FormEvento({ evento, userName, onSalvar, onFechar, salvando }: FormEventoProps) {
  const [form, setForm] = useState<EventoForm>({
    data: evento?.data ?? hojeIso(),
    descricao: evento?.descricao ?? '',
    professor: evento?.professor ?? userName,
    local: evento?.local ?? '',
    horario: evento?.horario ?? '',
    subDivisao: evento?.subDivisao ?? '',
  });
  const [atletas, setAtletas] = useState<AtletaResumo[]>([]);

  useEffect(() => {
    atletaService
      .fetchResumo()
      .then(setAtletas)
      .catch((error) => avisar.erro(mensagemDeErro(error, 'Não foi possível carregar os atletas.')));
  }, []);

  const opcoes = useMemo(
    () =>
      SUBDIVISOES.map((opcao) => {
        const total = atletas.filter((atleta) => atleta.subDivisao === opcao.value).length;
        return { ...opcao, detalhe: total === 0 ? 'Sem atletas' : `${total} ${total === 1 ? 'atleta' : 'atletas'}` };
      }),
    [atletas]
  );
  const convocados = atletas.filter((atleta) => atleta.subDivisao === form.subDivisao);

  const mudar = (campo: keyof EventoForm) => (valor: string) => setForm((atual) => ({ ...atual, [campo]: valor }));

  const salvar = async () => {
    const dados: EventoForm = {
      ...form,
      descricao: form.descricao.trim(),
      professor: form.professor.trim(),
      local: form.local.trim(),
      horario: form.horario.trim(),
    };
    if (!dados.descricao || !dados.professor || !dados.local || !dados.horario) {
      avisar.atencao('Preencha descrição, professor, local e horário.');
      return;
    }
    if (convocados.length === 0) {
      avisar.atencao('Escolha uma subdivisão que tenha ao menos 1 atleta.');
      return;
    }
    if (await onSalvar(dados)) onFechar();
  };

  return (
    <Janela
      visivel
      titulo={evento ? 'Editar treino' : 'Novo treino'}
      onFechar={onFechar}
      largura={680}
      rodape={
        <>
          <Botao titulo="Cancelar" variante="contorno" onPress={onFechar} disabled={salvando} />
          <Botao titulo={evento ? 'Salvar treino' : 'Adicionar treino'} onPress={salvar} carregando={salvando} />
        </>
      }
    >
      <Campo label="Descrição" placeholder="Descrição do treino" value={form.descricao} onChangeText={mudar('descricao')} obrigatorio />
      <Grade>
        <Campo label="Horário" placeholder="Horário (ex: 10:00)" mascara="hora" value={form.horario} onChangeText={mudar('horario')} obrigatorio />
        <Campo label="Local" placeholder="Local do Treino" value={form.local} onChangeText={mudar('local')} obrigatorio />
        <Campo label="Professor" placeholder="Nome do Professor" value={form.professor} onChangeText={mudar('professor')} obrigatorio />
        <Seletor
          label="Subdivisão"
          placeholder="Escolha quem treina"
          value={form.subDivisao || null}
          opcoes={opcoes}
          onChange={mudar('subDivisao')}
          obrigatorio
        />
      </Grade>
      {convocados.length > 0 && (
        <Texto variante="detalhe">
          {convocados.length} {convocados.length === 1 ? 'atleta' : 'atletas'}: {convocados.map((atleta) => atleta.nomeCompleto).join(', ')}
        </Texto>
      )}
      <View>
        <Texto variante="rotulo">Data: {new Date(`${form.data}T00:00:00`).toLocaleDateString('pt-BR')}</Texto>
        <Calendar
          current={form.data}
          onDayPress={(dia) => mudar('data')(dia.dateString)}
          minDate={evento && evento.data < hojeIso() ? evento.data : hojeIso()}
          markedDates={{ [form.data]: { selected: true, selectedColor: COLORS.azul, selectedTextColor: COLORS.branco } }}
          theme={{
            todayTextColor: COLORS.azulVivo,
            arrowColor: COLORS.azul,
            textSectionTitleColor: COLORS.textoSuave,
            dayTextColor: COLORS.texto,
            monthTextColor: COLORS.texto,
            textDayFontFamily: FONTES.media,
            textMonthFontFamily: FONTES.subtitulo,
            textDayHeaderFontFamily: FONTES.media,
            textMonthFontSize: 20,
          }}
        />
      </View>
    </Janela>
  );
}
