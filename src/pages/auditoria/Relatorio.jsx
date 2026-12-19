import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { formatarEndereco } from '../../utils/endereco.js';
import { imprimirComoPdf } from '../../utils/imprimir.js';
import {
  CHECKLISTS,
  perguntasDoCapitulo,
  secoesDoCapitulo,
  rotuloCapitulo,
} from '../../data/checklists.js';
import { calcularResultados } from './Conclusao.jsx';

const vazio = (v) => (v && String(v).trim() ? v : '—');
const pct = (n) => `${n.toFixed(1).replace('.', ',')}%`;

const CLASSE_STATUS = { Conforme: 'ok', 'Não conforme': 'nc', 'N/A': 'na' };

function Status({ status }) {
  if (!status) return <span className="rp-badge rp-badge-none">Não avaliado</span>;
  return <span className={`rp-badge rp-badge-${CLASSE_STATUS[status]}`}>{status}</span>;
}

function Info({ label, value, wide }) {
  return (
    <div className={`rp-info ${wide ? 'rp-info-wide' : ''}`}>
      <span className="rp-info-label">{label}</span>
      <span className="rp-info-value">{vazio(value)}</span>
    </div>
  );
}

export default function Relatorio() {
  const { auditoria: a, nomeAuditor } = useApp();
  const [incluirNaoAvaliadas, setIncluirNaoAvaliadas] = useState(true);

  const capitulos = CHECKLISTS[a.norma] || [];
  const r = calcularResultados(a);
  const resp = (id) => a.respostas[id] || {};

  const nomeMembro = (membroId) => {
    const m = a.equipe.find((x) => x.id === membroId);
    return m ? nomeAuditor(m.auditorId) : '';
  };
  const equipe = a.equipe.filter((m) => m.auditorId);
  const representantes = a.representantes.filter((x) => x.nome.trim());

  const salvarPdf = () => imprimirComoPdf(['Relatorio_Auditoria', a.cliente, a.data]);

  const tituloArtigo = (p) => (p.tituloArtigo ? `${p.artigo} — ${p.tituloArtigo}` : p.artigo);
  const hoje = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="report-wrap">
      <div className="report-toolbar">
        <div>
          <strong>Prévia do relatório</strong>
          <p className="muted">Na janela de impressão, escolha o destino “Salvar como PDF”.</p>
        </div>
        <div className="report-toolbar-actions">
          <label className={`choice ${incluirNaoAvaliadas ? 'is-checked' : ''}`}>
            <input
              type="checkbox"
              checked={incluirNaoAvaliadas}
              onChange={(e) => setIncluirNaoAvaliadas(e.target.checked)}
            />
            <span className="choice-box" aria-hidden="true" />
            Incluir perguntas não avaliadas
          </label>
          <button className="btn btn-primary" onClick={salvarPdf}>
            <FileDown size={16} /> Salvar PDF
          </button>
        </div>
      </div>

      <article className="report">
        {/* Cabeçalho */}
        <header className="rp-header">
          <div className="rp-brand">
            <span className="rp-logo">✓</span>
            <span>4Q-SGI</span>
          </div>
          <div className="rp-header-right">
            <span>Emitido em {hoje}</span>
          </div>
        </header>

        <div className="rp-cover">
          <p className="rp-eyebrow">Relatório de Auditoria{a.auditoriaInterna ? ' Interna' : ''}</p>
          <h1>{vazio(a.cliente)}</h1>
          <p className="rp-cover-sub">
            {a.norma || 'Norma não definida'}
            {a.area ? ` · ${a.area}` : ''}
          </p>
        </div>

        {/* 1. Plano de auditoria */}
        <section className="rp-section">
          <h2><span>1</span> Informações iniciais</h2>
          <div className="rp-info-grid">
            <Info label="Cliente" value={a.cliente} />
            <Info label="Data da auditoria" value={a.data} />
            <Info label="Endereço da auditoria" value={formatarEndereco(a.endereco)} wide />
          </div>
        </section>

        <section className="rp-section">
          <h2><span>2</span> Informações da auditoria</h2>
          <div className="rp-info-grid">
            <Info label="Objetivo da auditoria" value={a.auditoriaInterna ? 'Auditoria Interna' : ''} />
            <Info label="Cronograma e objetivos enviados ao fornecedor" value={a.cronogramaEnviado} />
            <Info label="Norma relacionada" value={a.norma} />
            {a.norma === 'RDC 665' && <Info label="Área" value={a.area} />}
            <Info label="Método da auditoria" value={a.metodo} />
            <Info label="Alocação de mais recursos" value={a.maisRecursos} />
            <Info label="Recursos alocados" value={a.recursosAlocados} />
            <Info label="Arranjos logísticos" value={a.arranjosLogisticos} />
            <Info label="Descrição dos arranjos logísticos" value={a.arranjosTexto} />
            <Info label="Reunião de abertura" value={a.reuniaoAbertura} />
            <Info label="Reunião de fechamento" value={a.reuniaoFechamento} />
            <Info label="Tempo total da auditoria" value={a.tempoTotal} />
          </div>
        </section>

        <section className="rp-section rp-avoid-break">
          <h2><span>3</span> Equipe de auditoria e representantes</h2>
          <div className="rp-two-cols">
            <table className="rp-table">
              <thead>
                <tr><th>Equipe de auditoria</th><th>Função</th></tr>
              </thead>
              <tbody>
                {equipe.length ? equipe.map((m) => (
                  <tr key={m.id}><td>{nomeAuditor(m.auditorId)}</td><td>{vazio(m.funcao)}</td></tr>
                )) : <tr><td colSpan={2} className="rp-empty">Nenhum auditor informado</td></tr>}
              </tbody>
            </table>
            <table className="rp-table">
              <thead>
                <tr><th>Representante auditado</th><th>Função na auditoria</th></tr>
              </thead>
              <tbody>
                {representantes.length ? representantes.map((x) => (
                  <tr key={x.id}><td>{x.nome}</td><td>{vazio(x.funcao)}</td></tr>
                )) : <tr><td colSpan={2} className="rp-empty">Nenhum representante informado</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Resultado */}
        <section className="rp-section rp-avoid-break">
          <h2><span>4</span> Resultado da auditoria</h2>
          <div className="rp-kpis">
            <div className="rp-kpi rp-kpi-main">
              <span>Taxa de conformidade</span>
              <strong>{pct(r.taxa)}</strong>
            </div>
            <div className="rp-kpi"><span>Requisitos avaliados</span><strong>{r.avaliados}<small> / {r.total}</small></strong></div>
            <div className="rp-kpi rp-kpi-ok"><span>Conformidades</span><strong>{r.conformes}</strong></div>
            <div className="rp-kpi rp-kpi-nc"><span>Não conformidades</span><strong>{r.naoConformes}</strong></div>
            <div className="rp-kpi rp-kpi-na"><span>Não aplicáveis</span><strong>{r.na}</strong></div>
            <div className="rp-kpi"><span>Sugestões de melhoria</span><strong>{r.sugestoes}</strong></div>
          </div>

          {capitulos.length > 0 && (
            <table className="rp-table rp-table-num">
              <thead>
                <tr>
                  <th>Capítulo</th>
                  <th>Auditor responsável</th>
                  <th>Avaliadas</th>
                  <th>C</th>
                  <th>NC</th>
                  <th>N/A</th>
                  <th>Conformidade</th>
                </tr>
              </thead>
              <tbody>
                {capitulos.map((cap, i) => {
                  const ps = perguntasDoCapitulo(cap).map((p) => resp(p.id));
                  const av = ps.filter((x) => x.status).length;
                  const c = ps.filter((x) => x.status === 'Conforme').length;
                  const nc = ps.filter((x) => x.status === 'Não conforme').length;
                  const na = ps.filter((x) => x.status === 'N/A').length;
                  const taxa = av ? (c / av) * 100 : 0;
                  return (
                    <tr key={cap.id}>
                      <td>{rotuloCapitulo(cap, i)} — {cap.titulo}</td>
                      <td>{vazio(nomeMembro(a.responsaveis[cap.id]))}</td>
                      <td>{av} / {ps.length}</td>
                      <td>{c}</td>
                      <td>{nc}</td>
                      <td>{na}</td>
                      <td>
                        <div className="rp-bar"><div style={{ width: `${taxa}%` }} /></div>
                        <span className="rp-bar-label">{av ? pct(taxa) : '—'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* 5. Checklist detalhado */}
        <section className="rp-section">
          <h2><span>5</span> Checklist detalhado</h2>
          {capitulos.length === 0 && <p className="rp-empty">Norma não selecionada.</p>}
          {capitulos.map((cap, i) => {
            const secoes = secoesDoCapitulo(cap)
              .map((s) => ({
                ...s,
                perguntas: incluirNaoAvaliadas ? s.perguntas : s.perguntas.filter((p) => resp(p.id).status),
              }))
              .filter((s) => s.perguntas.length);
            if (!secoes.length) return null;
            return (
              <div key={cap.id} className="rp-chapter">
                <h3>Cap {rotuloCapitulo(cap, i)} — {cap.titulo}</h3>
                {secoes.map((sec) => (
                  <div key={sec.codigo || cap.id}>
                    {sec.titulo && <h4>{sec.codigo} {sec.titulo}</h4>}
                    {sec.perguntas.map((p) => {
                      const x = resp(p.id);
                      return (
                        <div className="rp-question" key={p.id}>
                          <div className="rp-question-head">
                            <strong>{tituloArtigo(p)}</strong>
                            <Status status={x.status} />
                          </div>
                          <p>{p.pergunta}</p>
                          {x.evidencia && (
                            <>
                              <p className="rp-label">Evidência</p>
                              <p className="rp-pre">{x.evidencia}</p>
                            </>
                          )}
                          {x.sugestao && (
                            <>
                              <p className="rp-label">Sugestão de melhoria</p>
                              <p className="rp-pre">{vazio(x.sugestaoTexto)}</p>
                            </>
                          )}
                          {(x.anexos?.length > 0 || x.status) && (
                            <p className="rp-meta">
                              {x.anexos?.length > 0 && <>Anexos: {x.anexos.join(', ')}</>}
                              {x.anexos?.length > 0 && x.status && ' · '}
                              {x.status && <>Avaliado por {vazio(x.auditor)} em {x.horario}</>}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            );
          })}
        </section>

        {/* 6. Conclusão */}
        <section className="rp-section">
          <h2><span>6</span> Conclusão</h2>
          {a.conclusaoGerada ? (
            <p className="rp-pre rp-conclusion">{a.conclusaoGerada}</p>
          ) : (
            <p className="rp-empty">Conclusão ainda não gerada (use “Gerar conclusão” na aba Conclusão).</p>
          )}
        </section>

        {/* 7. Aprovação */}
        <section className="rp-section rp-avoid-break">
          <h2><span>7</span> Aprovação</h2>
          <div className="rp-signatures">
            <div className="rp-signature">
              <div className="rp-sign-line" />
              <strong>{vazio(nomeMembro(a.elaboradoPor))}</strong>
              <span>Relatório desenvolvido por</span>
            </div>
            {equipe.length > 1 && (
              <div className="rp-signature">
                <div className="rp-sign-line" />
                <strong>{vazio(nomeMembro(a.revisadoPor))}</strong>
                <span>Revisado por</span>
              </div>
            )}
          </div>
        </section>

        <footer className="rp-footer">
          4Q-SGI · Relatório de auditoria · {vazio(a.cliente)} · {a.norma}
        </footer>
      </article>
    </div>
  );
}
