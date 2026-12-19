import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { SelectField } from '../../components/Fields.jsx';
import { CHECKLISTS, perguntasDoCapitulo } from '../../data/checklists.js';

export function calcularResultados(auditoria) {
  const perguntas = (CHECKLISTS[auditoria.norma] || []).flatMap(perguntasDoCapitulo);
  const resp = perguntas.map((p) => auditoria.respostas[p.id] || {});
  const avaliados = resp.filter((r) => r.status).length;
  const conformes = resp.filter((r) => r.status === 'Conforme').length;
  const naoConformes = resp.filter((r) => r.status === 'Não conforme').length;
  const na = resp.filter((r) => r.status === 'N/A').length;
  const sugestoes = resp.filter((r) => r.sugestao).length;
  const taxa = avaliados ? (conformes / avaliados) * 100 : 0;
  return { total: perguntas.length, avaliados, conformes, naoConformes, na, sugestoes, taxa };
}

export default function Conclusao() {
  const { auditoria: a, atualizar, nomeAuditor } = useApp();
  const [gerado, setGerado] = useState(false);
  const r = calcularResultados(a);

  const auditoresEquipe = a.equipe
    .filter((m) => m.auditorId)
    .map((m) => ({ value: m.id, label: nomeAuditor(m.auditorId) || '(sem nome)' }));

  const gerar = () => {
    atualizar({ conclusaoGerada: a.conclusaoTexto });
    setGerado(true);
    setTimeout(() => setGerado(false), 2500);
  };

  const stats = [
    { titulo: 'Requisitos avaliados', valor: r.avaliados, extra: `de ${r.total}` },
    { titulo: 'Conformidades', valor: r.conformes, cls: 'ok' },
    { titulo: 'Não conformidades', valor: r.naoConformes, cls: 'nc' },
    { titulo: 'Não aplicáveis', valor: r.na, cls: 'na' },
    { titulo: 'Sugestões de melhoria', valor: r.sugestoes },
  ];

  return (
    <div className="stack">
      <section className="card">
        <h2 className="card-title">Resultado da auditoria</h2>
        <div className="stats-grid">
          <div className="stat stat-highlight">
            <span className="stat-title">Taxa de conformidade</span>
            <span className="stat-value">{r.taxa.toFixed(1).replace('.', ',')}%</span>
          </div>
          {stats.map((s) => (
            <div className={`stat ${s.cls ? `stat-${s.cls}` : ''}`} key={s.titulo}>
              <span className="stat-title">{s.titulo}</span>
              <span className="stat-value">
                {s.valor} {s.extra && <small className="muted">{s.extra}</small>}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Conclusão</h2>
        <label className="field">
          <span className="field-label">Texto livre do relatório</span>
          <textarea
            className="input"
            rows={10}
            value={a.conclusaoTexto}
            onChange={(e) => atualizar({ conclusaoTexto: e.target.value })}
          />
        </label>
        <div className="actions-end">
          {gerado && (
            <span className="success"><CheckCircle2 size={16} /> Conclusão adicionada ao relatório</span>
          )}
          <button className="btn btn-primary" onClick={gerar} disabled={!a.conclusaoTexto.trim()}>
            Gerar conclusão
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Aprovação</h2>
        {auditoresEquipe.length === 0 && (
          <p className="hint">Adicione auditores na Equipe de Auditoria (Plano de Auditoria).</p>
        )}
        <div className="grid grid-2">
          <SelectField
            label="Relatório desenvolvido por:"
            value={a.elaboradoPor}
            onChange={(v) => atualizar({ elaboradoPor: v })}
            options={auditoresEquipe}
          />
        </div>
        {auditoresEquipe.length > 1 && (
          <div className="grid grid-2">
            <SelectField
              label="Revisado por:"
              value={a.revisadoPor}
              onChange={(v) => atualizar({ revisadoPor: v })}
              options={auditoresEquipe.filter((x) => x.value !== a.elaboradoPor)}
            />
          </div>
        )}
      </section>
    </div>
  );
}
