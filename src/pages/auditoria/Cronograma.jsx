import { useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Plus, X, Copy, ArrowUp, ArrowDown, ArrowDownUp, Eye, PencilLine, FileDown,
  RotateCcw, Utensils, DoorOpen, DoorClosed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { mascaraData } from '../../components/Fields.jsx';
import { formatarEndereco, normalizarEndereco } from '../../utils/endereco.js';
import { imprimirComoPdf } from '../../utils/imprimir.js';
import {
  linhaAgenda, normalizarCronograma, ordenarAgenda, datasDaAgenda, extrairHorario, minutos,
  ehIntervalo, textoSecao, SECOES_TEXTO,
} from '../../data/cronograma.js';

const vazio = (v) => (v && String(v).trim() ? v : '—');

export default function Cronograma() {
  const { auditoria: a, atualizar } = useApp();
  const [modo, setModo] = useState('editar');
  const c = normalizarCronograma(a.cronograma);

  const setCrono = (patch) =>
    atualizar((s) => {
      const atual = normalizarCronograma(s.cronograma);
      return { cronograma: { ...atual, ...(typeof patch === 'function' ? patch(atual) : patch) } };
    });

  const salvarPdf = () => {
    flushSync(() => setModo('previa'));
    imprimirComoPdf(['Plano_de_Auditoria', a.cliente, datasDaAgenda(c.agenda)[0] || a.data]);
  };

  return (
    <div className="report-wrap">
      <div className="crono-actions">
        <div className="segmented" role="tablist">
          <button className={modo === 'editar' ? 'on' : ''} onClick={() => setModo('editar')}>
            <PencilLine size={15} /> Editar
          </button>
          <button className={modo === 'previa' ? 'on' : ''} onClick={() => setModo('previa')}>
            <Eye size={15} /> Pré-visualizar
          </button>
        </div>
        <button className="btn btn-primary" onClick={salvarPdf}>
          <FileDown size={16} /> Salvar PDF
        </button>
      </div>

      {modo === 'editar' ? (
        <Editor a={a} c={c} setCrono={setCrono} />
      ) : (
        <DocumentoCronograma a={a} c={c} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

function Editor({ a, c, setCrono }) {
  const agenda = c.agenda;
  const setAgenda = (fn) => setCrono((s) => ({ agenda: fn(s.agenda) }));

  const setLinha = (id, patch) => setAgenda((ag) => ag.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const remover = (id) => setAgenda((ag) => ag.filter((l) => l.id !== id));
  const duplicar = (id) =>
    setAgenda((ag) => {
      const i = ag.findIndex((l) => l.id === id);
      return [...ag.slice(0, i + 1), { ...ag[i], id: linhaAgenda().id }, ...ag.slice(i + 1)];
    });
  const mover = (id, d) =>
    setAgenda((ag) => {
      const i = ag.findIndex((l) => l.id === id);
      const j = i + d;
      if (j < 0 || j >= ag.length) return ag;
      const nova = [...ag];
      [nova[i], nova[j]] = [nova[j], nova[i]];
      return nova;
    });

  /** Nova linha continua de onde a última parou (mesma data, início = fim anterior). */
  const adicionar = (patch = {}) =>
    setAgenda((ag) => {
      const ultima = ag[ag.length - 1];
      return [
        ...ag,
        linhaAgenda({
          data: ultima?.data || a.data || '',
          inicio: ultima?.fim || '',
          ...patch,
        }),
      ];
    });

  const adicionarAbertura = () =>
    adicionar({
      processo: 'Reunião de abertura',
      requisitos: 'X',
      auditado: 'Lideranças',
      inicio: extrairHorario(a.reuniaoAbertura) || agenda[agenda.length - 1]?.fim || '',
    });
  const adicionarAlmoco = () => adicionar({ processo: 'Almoço', inicio: '12:00', fim: '13:30', auditado: 'X' });
  const adicionarEncerramento = () =>
    adicionar({
      processo: 'Reunião de encerramento',
      requisitos: 'X',
      auditado: 'Lideranças',
      ...(extrairHorario(a.reuniaoFechamento) ? { inicio: extrairHorario(a.reuniaoFechamento) } : {}),
    });

  const dias = datasDaAgenda(agenda);
  // Almoço, janta e intervalos não contam como atividade
  const qtdAtividades = agenda.filter((l) => !ehIntervalo(l.processo)).length;

  return (
    <div className="stack">
      <section className="card">
        <h2 className="card-title">Escopo da auditoria</h2>
        <textarea
          className="input"
          rows={3}
          aria-label="Escopo da auditoria"
          value={c.escopo}
          onChange={(e) => setCrono({ escopo: e.target.value })}
        />
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Agenda de auditoria</h2>
            <p className="hint">
              {!agenda.length
                ? 'Adicione as atividades na ordem em que acontecerão.'
                : !qtdAtividades
                  ? 'Nenhuma atividade (apenas intervalos)'
                  : `${qtdAtividades} atividade${qtdAtividades > 1 ? 's' : ''}${dias.length ? ` em ${dias.length} dia${dias.length > 1 ? 's' : ''}` : ''}`}
            </p>
          </div>
          <button
            className="btn btn-outline"
            onClick={() => setAgenda(ordenarAgenda)}
            disabled={agenda.length < 2}
            title="Ordenar por data e horário de início"
          >
            <ArrowDownUp size={16} /> Ordenar por data/hora
          </button>
        </div>

        {agenda.length > 0 && (
          <div className="agenda">
            <div className="agenda-row agenda-head">
              <span>Data</span>
              <span>Início</span>
              <span>Fim</span>
              <span>Área / Departamento / Processos</span>
              <span>Requisitos</span>
              <span>Auditado</span>
              <span />
            </div>
            {agenda.map((l, i) => {
              const ini = minutos(l.inicio);
              const fim = minutos(l.fim);
              const horarioInvalido = ini !== null && fim !== null && fim <= ini;
              return (
                <div className={`agenda-row ${ehIntervalo(l.processo) ? 'is-break' : ''}`} key={l.id}>
                  <input
                    className="input"
                    inputMode="numeric"
                    placeholder="DD/MM/AAAA"
                    aria-label="Data"
                    value={l.data}
                    onChange={(e) => setLinha(l.id, { data: mascaraData(e.target.value) })}
                  />
                  <input
                    className="input"
                    type="time"
                    aria-label="Início"
                    value={l.inicio}
                    onChange={(e) => setLinha(l.id, { inicio: e.target.value })}
                  />
                  <input
                    className={`input ${horarioInvalido ? 'is-invalid' : ''}`}
                    type="time"
                    aria-label="Fim"
                    title={horarioInvalido ? 'O fim deve ser depois do início' : undefined}
                    value={l.fim}
                    onChange={(e) => setLinha(l.id, { fim: e.target.value })}
                  />
                  <textarea
                    className="input"
                    rows={1}
                    aria-label="Área / Departamento / Processos"
                    value={l.processo}
                    onChange={(e) => setLinha(l.id, { processo: e.target.value })}
                  />
                  <input
                    className="input"
                    aria-label="Requisitos"
                    value={l.requisitos}
                    onChange={(e) => setLinha(l.id, { requisitos: e.target.value })}
                  />
                  <input
                    className="input"
                    aria-label="Auditado"
                    value={l.auditado}
                    onChange={(e) => setLinha(l.id, { auditado: e.target.value })}
                  />
                  <div className="agenda-actions">
                    <button className="mini-btn" title="Mover para cima" disabled={i === 0} onClick={() => mover(l.id, -1)}>
                      <ArrowUp size={14} />
                    </button>
                    <button className="mini-btn" title="Duplicar" onClick={() => duplicar(l.id)}>
                      <Copy size={14} />
                    </button>
                    <button
                      className="mini-btn"
                      title="Mover para baixo"
                      disabled={i === agenda.length - 1}
                      onClick={() => mover(l.id, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button className="mini-btn danger" title="Excluir atividade" onClick={() => remover(l.id)}>
                      <X size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}


        <div className="agenda-add">
          <button className="btn btn-primary" onClick={() => adicionar()}>
            <Plus size={16} /> Adicionar atividade
          </button>
          <button className="btn btn-outline" onClick={adicionarAbertura}>
            <DoorOpen size={16} /> Reunião de abertura
          </button>
          <button className="btn btn-outline" onClick={adicionarAlmoco}>
            <Utensils size={16} /> Almoço
          </button>
          <button className="btn btn-outline" onClick={adicionarEncerramento}>
            <DoorClosed size={16} /> Reunião de encerramento
          </button>
        </div>
      </section>

      {SECOES_TEXTO.map(({ campo, titulo }) => (
        <section className="card" key={campo}>
          <div className="card-head">
            <h2 className="card-title">{titulo}</h2>
            {c[campo] !== null && (
              <button className="btn btn-outline" onClick={() => setCrono({ [campo]: null })}>
                <RotateCcw size={15} /> Restaurar texto padrão
              </button>
            )}
          </div>
          <textarea
            className="input"
            rows={campo === 'confidencialidade' || campo === 'metodologia' ? 3 : 5}
            value={textoSecao(c, campo, a.norma)}
            onChange={(e) => setCrono({ [campo]: e.target.value })}
          />
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Documento (prévia e PDF)                                            */
/* ------------------------------------------------------------------ */

function Linhas({ itens }) {
  if (!itens.length) return '—';
  return itens.map((t, i) => <div key={i}>{t}</div>);
}

export function DocumentoCronograma({ a, c }) {
  const { nomeAuditor } = useApp();
  const end = normalizarEndereco(a.endereco);

  const membros = a.equipe
    .filter((m) => m.auditorId)
    .map((m) => ({ ...m, nome: nomeAuditor(m.auditorId) }));
  const lideres = membros.filter((m) => m.funcao === 'Líder da auditoria').map((m) => m.nome);
  const auditores = membros.filter((m) => m.funcao !== 'Líder da auditoria' && m.funcao !== 'Observador').map((m) => m.nome);
  const observadores = membros.filter((m) => m.funcao === 'Observador').map((m) => m.nome);
  const representantes = a.representantes.filter((r) => r.nome.trim());

  const dias = datasDaAgenda(c.agenda);
  const datas = dias.length ? dias.join('; ') : a.data;
  const norma = a.norma ? `${a.norma}${a.area ? ` — ${a.area}` : ''}` : '';

  let secao = 3;

  return (
    <article className="report crono-doc">
      <header className="cd-header">
        <div className="rp-brand">
          <span className="rp-logo">✓</span>
          <span>4Q-SGI</span>
        </div>
        <h1>Plano de Auditoria</h1>
      </header>

      <section className="cd-section">
        <h2>1. Informações gerais</h2>
        <table className="cd-table cd-info">
          <colgroup>
            <col style={{ width: '20%' }} />
            <col style={{ width: '30%' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '30%' }} />
          </colgroup>
          <tbody>
            <tr><th>Empresa:</th><td colSpan={3}>{vazio(a.cliente)}</td></tr>
            <tr><th>Endereço:</th><td colSpan={3}>{vazio(formatarEndereco(a.endereco))}</td></tr>
            <tr>
              <th>Cidade:</th><td>{vazio(end.cidade)}</td>
              <th>Estado:</th><td>{vazio(end.estado)}</td>
            </tr>
            <tr>
              <th>Representante:</th>
              <td colSpan={3}>
                {representantes.length
                  ? representantes.map((r) => (
                    <div key={r.id} className="cd-person">
                      <strong>{r.nome}</strong>
                      {r.funcao && <span>{r.funcao}</span>}
                    </div>
                  ))
                  : '—'}
              </td>
            </tr>
            <tr>
              <th>Auditor Líder:</th><td><Linhas itens={lideres} /></td>
              <th>Auditor(es):</th><td><Linhas itens={auditores} /></td>
            </tr>
            {observadores.length > 0 && (
              <tr><th>Observador(es):</th><td colSpan={3}>{observadores.join(', ')}</td></tr>
            )}
            <tr>
              <th>Data da Auditoria:</th><td>{vazio(datas)}</td>
              <th>Norma:</th><td>{vazio(norma)}</td>
            </tr>
            {(a.metodo || a.tempoTotal) && (
              <tr>
                <th>Método:</th><td>{vazio(a.metodo)}</td>
                <th>Tempo total:</th><td>{vazio(a.tempoTotal)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="cd-section">
        <h2>2. Escopo da auditoria</h2>
        <div className="cd-box cd-escopo">{c.escopo.trim() ? c.escopo : <span className="rp-empty">Escopo não informado</span>}</div>
      </section>

      <section className="cd-section">
        <h2>3. Agenda de auditoria</h2>
        <table className="cd-table cd-agenda">
          <colgroup>
            <col style={{ width: '13%' }} />
            <col style={{ width: '8.5%' }} />
            <col style={{ width: '8.5%' }} />
            <col style={{ width: '30%' }} />
            <col style={{ width: '22%' }} />
            <col style={{ width: '18%' }} />
          </colgroup>
          <thead>
            <tr>
              <th>Data</th>
              <th colSpan={2}>Horário</th>
              <th>Área/Departamento/ Processos</th>
              <th>Requisitos</th>
              <th>Auditado</th>
            </tr>
          </thead>
          <tbody>
            {c.agenda.length ? (
              c.agenda.map((l) => (
                <tr key={l.id} className={ehIntervalo(l.processo) ? 'cd-break' : ''}>
                  <td className="c">{l.data}</td>
                  <td className="c">{l.inicio}</td>
                  <td className="c">{l.fim}</td>
                  <td className="pre">{l.processo}</td>
                  <td className="c pre">{l.requisitos}</td>
                  <td className="c pre">{l.auditado}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} className="c rp-empty">Nenhuma atividade programada</td></tr>
            )}
          </tbody>
        </table>
      </section>

      {SECOES_TEXTO.map(({ campo, titulo }) => {
        const texto = textoSecao(c, campo, a.norma);
        if (!texto.trim()) return null;
        secao += 1;
        return (
          <section className="cd-section cd-keep" key={campo}>
            <h2>{secao}. {titulo}</h2>
            <div className="cd-box pre">{texto}</div>
          </section>
        );
      })}

      <footer className="rp-footer">4Q-SGI · Plano de auditoria · {vazio(a.cliente)}</footer>
    </article>
  );
}
