import { useRef, useState, useEffect } from 'react';
import { Paperclip, X, HelpCircle, ArrowUp } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { CHECKLISTS, perguntasDoCapitulo, secoesDoCapitulo, rotuloCapitulo } from '../../data/checklists.js';

const STATUS = ['Conforme', 'Não conforme', 'N/A'];

export default function Checklist() {
  const { auditoria: a, atualizar, nomeAuditor } = useApp();
  const [subAba, setSubAba] = useState('capitulos');
  // Para onde rolar ao abrir as Perguntas: { cap: id } (capítulo clicado) ou { auto: true }.
  const alvoScroll = useRef(null);
  const capitulos = CHECKLISTS[a.norma] || [];

  const abrirPerguntas = (capId = null) => {
    if (subAba === 'perguntas') return;
    alvoScroll.current = capId ? { cap: capId } : { auto: true };
    setSubAba('perguntas');
  };

  const membros = a.equipe
    .filter((m) => m.auditorId)
    .map((m) => ({ value: m.id, label: nomeAuditor(m.auditorId) || '(sem nome)' }));

  const nomeResponsavel = (capId) => {
    const membro = a.equipe.find((m) => m.id === a.responsaveis[capId]);
    return membro ? nomeAuditor(membro.auditorId) : '';
  };

  useEffect(() => {
    const alvo = alvoScroll.current;
    if (subAba !== 'perguntas' || !alvo) return;
    alvoScroll.current = null;

    if (alvo.cap) {
      document.getElementById(`cap-${alvo.cap}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Vai para a primeira pergunta não respondida (na ordem do checklist);
    // se todas estiverem respondidas (ou a primeira pendente for a do topo), vai para o início da página.
    const ids = capitulos.flatMap((cap) => perguntasDoCapitulo(cap).map((p) => p.id));
    const idx = ids.findIndex((id) => !a.respostas[id]?.status);
    if (idx > 0) {
      document.getElementById(`perg-${ids[idx]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      document.querySelector('.content')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [subAba]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!a.norma) {
    return (
      <div className="card empty">
        Selecione a <strong>Norma Relacionada</strong> no Plano de Auditoria para carregar o checklist.
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="subtabs">
        <button className={subAba === 'capitulos' ? 'active' : ''} onClick={() => setSubAba('capitulos')}>
          Capítulos
        </button>
        <button className={subAba === 'perguntas' ? 'active' : ''} onClick={() => abrirPerguntas()}>
          Perguntas
        </button>
      </div>

      {subAba === 'capitulos' &&
        capitulos.map((cap, i) => {
          const perguntas = perguntasDoCapitulo(cap);
          const respondidas = perguntas.filter((p) => a.respostas[p.id]?.status).length;
          return (
            <section className="card chapter-card" key={cap.id}>
              <div>
                <button
                  className="chapter-title link"
                  onClick={() => abrirPerguntas(cap.id)}
                >
                  CAP {rotuloCapitulo(cap, i)} - {cap.titulo}
                </button>
                <p className="muted">
                  {perguntas.length} {perguntas.length === 1 ? 'pergunta' : 'perguntas'}
                  {' · '}
                  {respondidas} respondida{respondidas === 1 ? '' : 's'}
                </p>
              </div>
              <label className="field chapter-select">
                <span className="field-label">Auditor responsável</span>
                <select
                  className="input"
                  value={a.responsaveis[cap.id] || ''}
                  onChange={(e) =>
                    atualizar((s) => ({ responsaveis: { ...s.responsaveis, [cap.id]: e.target.value } }))
                  }
                >
                  <option value="">{membros.length ? 'Selecione...' : 'Adicione a equipe no Plano'}</option>
                  {membros.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </label>
            </section>
          );
        })}

      {subAba === 'perguntas' &&
        capitulos.map((cap, i) => (
          <div key={cap.id} id={`cap-${cap.id}`} className="stack">
            <h3 className="cap-heading">Cap {rotuloCapitulo(cap, i)} <span className="muted">— {cap.titulo}</span></h3>
            {secoesDoCapitulo(cap).map((sec) => (
              <div key={sec.codigo || cap.id} className="stack">
                {sec.titulo && (
                  <h4 className="sec-heading">{sec.codigo} {sec.titulo}</h4>
                )}
                {sec.perguntas.map((p) => (
                  <Pergunta key={p.id} pergunta={p} responsavel={nomeResponsavel(cap.id)} />
                ))}
              </div>
            ))}
          </div>
        ))}

      <BotaoTopo />
    </div>
  );
}

/** Botão flutuante com seta que volta ao início da página; aparece depois de rolar um pouco. */
function BotaoTopo() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = document.querySelector('.content');
    if (!el) return;
    const aoRolar = () => setVisivel(el.scrollTop > 400);
    aoRolar();
    el.addEventListener('scroll', aoRolar, { passive: true });
    return () => el.removeEventListener('scroll', aoRolar);
  }, []);

  return (
    <button
      type="button"
      className={`back-to-top ${visivel ? 'is-visible' : ''}`}
      title="Voltar ao início"
      aria-label="Voltar ao início da página"
      tabIndex={visivel ? 0 : -1}
      onClick={() => document.querySelector('.content')?.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <ArrowUp size={22} />
    </button>
  );
}

function Pergunta({ pergunta: p, responsavel }) {
  const { auditoria, atualizar } = useApp();
  const fileRef = useRef(null);
  const r = auditoria.respostas[p.id] || {};

  const setResp = (patch) =>
    atualizar((s) => ({
      respostas: { ...s.respostas, [p.id]: { ...(s.respostas[p.id] || {}), ...patch } },
    }));

  const marcarStatus = (status) => {
    const agora = new Date();
    setResp({
      status: r.status === status ? '' : status,
      auditor: responsavel,
      horario: `${agora.toLocaleDateString('pt-BR')} ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    });
  };

  const anexos = r.anexos || [];

  return (
    <section className="card question-card" id={`perg-${p.id}`}>
      <div className="question-meta">
        {r.status
          ? `${r.auditor || responsavel || 'Auditor não definido'}, ${r.horario}`
          : responsavel || 'Auditor não definido'}
      </div>

      <div className="question-main">
        <h4 className="question-art">
          {p.artigo}
          {p.tituloArtigo && <span className="question-art-title"> — {p.tituloArtigo}</span>}
        </h4>
        <div className="question-text-row">
          <p className="question-text">{p.pergunta}</p>
          {p.orientacao && <Orientacao texto={p.orientacao} />}
        </div>
        <p className="question-hint">{p.sugestao}</p>

        <div className="status-row">
          {STATUS.map((s) => (
            <button
              key={s}
              className={`status-btn ${r.status === s ? `on s-${s === 'Conforme' ? 'ok' : s === 'N/A' ? 'na' : 'nc'}` : ''}`}
              onClick={() => marcarStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <label className={`choice ${r.sugestao ? 'is-checked' : ''}`}>
          <input type="checkbox" checked={!!r.sugestao} onChange={(e) => setResp({ sugestao: e.target.checked })} />
          <span className="choice-box" aria-hidden="true" />
          Sugestão de melhoria
        </label>
        {r.sugestao && (
          <div className="balloon">
            <textarea
              className="input"
              rows={3}
              autoFocus
              placeholder="Descreva a sugestão de melhoria..."
              value={r.sugestaoTexto || ''}
              onChange={(e) => setResp({ sugestaoTexto: e.target.value })}
            />
          </div>
        )}
      </div>

      <label className="field question-evidence">
        <span className="field-label">Evidência</span>
        <textarea
          className="input"
          rows={6}
          value={r.evidencia || ''}
          onChange={(e) => setResp({ evidencia: e.target.value })}
        />
      </label>

      <div className="question-attach">
        <span className="field-label">Anexo</span>
        <button className="attach-btn" title="Anexar arquivo" onClick={() => fileRef.current?.click()}>
          <Paperclip size={22} />
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            const nomes = Array.from(e.target.files || []).map((f) => f.name);
            setResp({ anexos: [...anexos, ...nomes] });
            e.target.value = '';
          }}
        />
        {anexos.map((nome, i) => (
          <span className="attach-chip" key={i} title={nome}>
            <span>{nome}</span>
            <button onClick={() => setResp({ anexos: anexos.filter((_, j) => j !== i) })}><X size={12} /></button>
          </span>
        ))}
      </div>
    </section>
  );
}

/** Botão "?" que abre um balão com a orientação ao auditor (coluna G da planilha). */
function Orientacao({ texto }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    };
    const esc = (e) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fechar);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fechar);
      document.removeEventListener('keydown', esc);
    };
  }, [aberto]);

  return (
    <div className="help" ref={ref}>
      <button
        type="button"
        className={`help-btn ${aberto ? 'on' : ''}`}
        title="Orientação ao auditor"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
      >
        <HelpCircle size={18} />
      </button>
      {aberto && (
        <div className="help-pop" role="dialog">
          <div className="help-pop-head">
            <strong>Orientação ao auditor</strong>
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar"><X size={14} /></button>
          </div>
          <div className="help-pop-body">{texto}</div>
        </div>
      )}
    </div>
  );
}
