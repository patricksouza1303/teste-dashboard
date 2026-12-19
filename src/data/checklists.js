// Estrutura dos checklists por norma.
// Os capítulos/perguntas abaixo são EXEMPLOS (placeholders) para montar a interface.
// Substitua/complete com o conteúdo real de cada norma aos poucos.
//
// Formato:
// { id, numero?, titulo, perguntas: [...] }  ou  { id, numero?, titulo, secoes: [{ codigo, titulo, perguntas: [...] }] }
// pergunta: { id, artigo, tituloArtigo?, pergunta, sugestao, orientacao? }

import ISO13485 from './iso13485.js';

export const NORMAS = ['ISO 9001', 'ISO 13485', 'RDC 665', 'ISO 22000'];
export const AREAS_RDC = ['Armazenador', 'Distribuidor', 'Fabricante', 'Importador'];

function exemplo(prefixo, titulos, perguntasPorCap = 2) {
  let art = 0;
  return titulos.map((titulo, i) => ({
    id: `${prefixo}-cap${i + 1}`,
    titulo,
    perguntas: Array.from({ length: perguntasPorCap }, (_, j) => {
      art += 1;
      return {
        id: `${prefixo}-cap${i + 1}-q${j + 1}`,
        artigo: `Art. ${art}º`,
        pergunta: 'Pergunta saída da norma (substituir pelo texto real).',
        sugestao: 'Sugestão de evidência a verificar (substituir).',
      };
    }),
  }));
}

export const CHECKLISTS = {
  'ISO 9001': exemplo('iso9001', [
    'Contexto da organização',
    'Liderança',
    'Planejamento',
    'Apoio',
    'Operação',
    'Avaliação de desempenho',
    'Melhoria',
  ]),
  'ISO 13485': ISO13485,
  'RDC 665': exemplo('rdc665', ['Título do capítulo', 'Título do capítulo', 'Título do capítulo']),
  'ISO 22000': exemplo('iso22000', ['Título do capítulo', 'Título do capítulo', 'Título do capítulo']),
};

export function romano(n) {
  const mapa = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let r = '';
  for (const [v, s] of mapa) while (n >= v) { r += s; n -= v; }
  return r;
}

/** Todas as perguntas de um capítulo, com ou sem seções. */
export const perguntasDoCapitulo = (cap) =>
  cap.secoes ? cap.secoes.flatMap((s) => s.perguntas) : cap.perguntas;

/** Seções do capítulo (capítulos sem seções viram uma seção única sem título). */
export const secoesDoCapitulo = (cap) =>
  cap.secoes || [{ codigo: '', titulo: '', perguntas: cap.perguntas }];

/** Rótulo do capítulo: usa o número da norma quando existir, senão algarismo romano. */
export const rotuloCapitulo = (cap, i) => cap.numero || romano(i + 1);
