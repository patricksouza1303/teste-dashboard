// Cronograma / Plano de auditoria (documento enviado ao cliente).
// Estrutura baseada no modelo "plano de auditoria.pdf".

const novoId = () => Math.random().toString(36).slice(2, 10);

export const cronogramaVazio = () => ({
  escopo: '',
  agenda: [],
  // null = usar o texto padrão (que acompanha a norma escolhida)
  objetivo: null,
  metodologia: null,
  notas: null,
  confidencialidade: null,
});

export const linhaAgenda = (patch = {}) => ({
  id: novoId(),
  data: '',
  inicio: '',
  fim: '',
  processo: '',
  requisitos: '',
  auditado: '',
  ...patch,
});

/** Garante que auditorias antigas (sem cronograma) tenham a estrutura completa. */
export const normalizarCronograma = (c) => ({ ...cronogramaVazio(), ...(c || {}) });

export const TEXTOS_PADRAO = {
  objetivo: (norma) =>
    [
      `Avaliar a adequação e a conformidade do Sistema de Gestão com referência à norma ${norma || '[norma]'}, bem como o cumprimento dos requisitos legais e regulamentares aplicáveis aos processos desta organização;`,
      'Avaliar se o Sistema de Gestão está implementado em todos os seus processos; e',
      'Avaliar se o Sistema de Gestão possibilita o cumprimento de sua Política e dos Objetivos estabelecidos pela Alta Direção.',
    ].join('\n'),
  metodologia: () =>
    'Entrevistas com os colaboradores, observação, análise de documentos operacionais, procedimentos sistêmicos, instruções de trabalho, registros, controles, indicadores de desempenho, riscos, entre outros documentos necessários para a constatação das conformidades com o padrão normativo adotado.',
  notas: () =>
    [
      'As áreas e/ou processos e horários relacionados poderão sofrer alterações durante a realização da auditoria, justificadas pela necessidade de extensão dos tempos programados em processos específicos em função dos resultados evidenciados durante sua verificação.',
      'Alterações por necessidade do cliente poderão ser realizadas desde que informadas com antecedência ao Auditor Líder, para que as adequações com os outros processos possam ser feitas sem prejudicar o andamento da auditoria.',
    ].join('\n'),
  confidencialidade: () =>
    'A equipe de auditoria mantém confidencialidade sobre todas as informações obtidas durante a realização desta auditoria, conforme cláusula específica do contrato de prestação de serviços firmado entre as partes.',
};

export const SECOES_TEXTO = [
  { campo: 'objetivo', titulo: 'Objetivo da auditoria' },
  { campo: 'metodologia', titulo: 'Metodologia de auditoria' },
  { campo: 'notas', titulo: 'Notas ao cliente' },
  { campo: 'confidencialidade', titulo: 'Confidencialidade' },
];

export const textoSecao = (crono, campo, norma) =>
  crono[campo] ?? TEXTOS_PADRAO[campo](norma);


export const ehIntervalo = (processo) => /almo[çc]o|jant(a|ar)\b|intervalo|caf[ée]|lanche/i.test(processo || '');

/** "DD/MM/AAAA" -> "AAAAMMDD" (para ordenar); vazio vai para o fim. */
const chaveData = (br) => {
  const m = (br || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}${m[2]}${m[1]}` : '99999999';
};

export const ordenarAgenda = (agenda) =>
  [...agenda].sort((x, y) =>
    `${chaveData(x.data)} ${x.inicio || '99:99'}`.localeCompare(`${chaveData(y.data)} ${y.inicio || '99:99'}`)
  );

/** Datas distintas da agenda, em ordem. */
export const datasDaAgenda = (agenda) =>
  [...new Set(agenda.map((l) => l.data).filter((d) => chaveData(d) !== '99999999'))].sort((x, y) =>
    chaveData(x).localeCompare(chaveData(y))
  );

/** Primeiro horário HH:MM encontrado num texto livre (ex.: "08:30 às 09:00"). */
export const extrairHorario = (texto) => {
  const m = (texto || '').match(/(\d{1,2})[:h;](\d{2})/);
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
};

export const minutos = (hhmm) => {
  const m = (hhmm || '').match(/^(\d{2}):(\d{2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
