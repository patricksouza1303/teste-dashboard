import { Plus, X } from 'lucide-react';
import { useApp, uid } from '../../context/AppContext.jsx';
import { TextField, SelectField, ChoiceGroup, DateField, Field } from '../../components/Fields.jsx';
import { NORMAS, AREAS_RDC } from '../../data/checklists.js';
import EnderecoFields from '../../components/EnderecoFields.jsx';
import { normalizarEndereco } from '../../utils/endereco.js';

const FUNCOES_EQUIPE = ['Líder da auditoria', 'Auditor', 'Observador'];
const FUNCOES_REPRESENTANTE = ['Representante auditado', 'Acompanhante setorial'];

export default function PlanoAuditoria() {
  const { auditoria: a, atualizar, auditores } = useApp();
  const set = (campo) => (valor) => atualizar({ [campo]: valor });

  // Equipe
  const setMembro = (id, patch) =>
    atualizar((s) => ({ equipe: s.equipe.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const removerMembro = (id) => atualizar((s) => ({ equipe: s.equipe.filter((m) => m.id !== id) }));
  const adicionarMembro = () =>
    atualizar((s) => ({ equipe: [...s.equipe, { id: uid(), auditorId: '', funcao: '' }] }));

  // Representantes
  const setRep = (id, patch) =>
    atualizar((s) => ({
      representantes: s.representantes.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  const removerRep = (id) =>
    atualizar((s) => ({ representantes: s.representantes.filter((r) => r.id !== id) }));
  const adicionarRep = () =>
    atualizar((s) => ({ representantes: [...s.representantes, { id: uid(), nome: '', funcao: '' }] }));

  const opcoesAuditores = auditores.map((x) => ({ value: x.id, label: x.nome }));

  return (
    <div className="stack">
      {/* Box 1 */}
      <section className="card">
        <h2 className="card-title">Informações Iniciais</h2>
        <div className="grid grid-2-1">
          <TextField label="Cliente" value={a.cliente} onChange={set('cliente')} placeholder="Nome da empresa" />
          <DateField label="Data da Auditoria" value={a.data} onChange={set('data')} />
        </div>
        <div className="grid">
          <EnderecoFields
            label="Endereço da auditoria"
            value={a.endereco}
            onChange={(patch) =>
              atualizar((s) => ({ endereco: { ...normalizarEndereco(s.endereco), ...patch } }))
            }
          />
        </div>
      </section>

      {/* Box 2 */}
      <section className="card">
        <h2 className="card-title">Informações da Auditoria</h2>

        <div className="grid grid-2">
          <div className="field">
            <span className="field-label">Objetivo da Auditoria</span>
            <div className="choice-row">
              <label className={`choice ${a.auditoriaInterna ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={a.auditoriaInterna}
                  onChange={(e) => atualizar({ auditoriaInterna: e.target.checked })}
                />
                <span className="choice-box" aria-hidden="true" />
                Auditoria Interna
              </label>
            </div>
          </div>
          <ChoiceGroup
            label="Cronograma e objetivos enviados ao e-mail do fornecedor?"
            value={a.cronogramaEnviado}
            onChange={set('cronogramaEnviado')}
            options={['Sim', 'Não']}
          />
        </div>

        <div className="grid grid-2">
          <div className={`grid ${a.norma === 'RDC 665' ? 'grid-2' : ''} nested`}>
            <SelectField
              label="Norma Relacionada"
              value={a.norma}
              onChange={(v) => atualizar({ norma: v, area: v === 'RDC 665' ? a.area : '' })}
              options={NORMAS}
            />
            {a.norma === 'RDC 665' && (
              <SelectField label="Área" value={a.area} onChange={set('area')} options={AREAS_RDC} />
            )}
          </div>
          <ChoiceGroup
            label="Método da Auditoria"
            value={a.metodo}
            onChange={set('metodo')}
            options={['Presencial', 'Online']}
          />
        </div>

        <div className="grid grid-2">
          <ChoiceGroup
            label="Alocação de mais recursos?"
            value={a.maisRecursos}
            onChange={set('maisRecursos')}
            options={['Sim', 'Não']}
          />
          <TextField
            label="Recursos alocados (se aplicável)"
            value={a.recursosAlocados}
            onChange={set('recursosAlocados')}
          />
        </div>

        <div className="grid grid-2">
          <ChoiceGroup
            label="Arranjos logísticos?"
            value={a.arranjosLogisticos}
            onChange={set('arranjosLogisticos')}
            options={['Sim', 'Não']}
          />
          <TextField
            label="Arranjos logísticos (se aplicável)"
            value={a.arranjosTexto}
            onChange={set('arranjosTexto')}
          />
        </div>

        <div className="grid grid-3">
          <TextField label="Reunião de abertura" value={a.reuniaoAbertura} onChange={set('reuniaoAbertura')} />
          <TextField label="Reunião de fechamento" value={a.reuniaoFechamento} onChange={set('reuniaoFechamento')} />
          <TextField label="Tempo total da auditoria" value={a.tempoTotal} onChange={set('tempoTotal')} />
        </div>
      </section>

      {/* Box 3 */}
      <section className="card">
        <h2 className="card-title">Equipe de Auditoria</h2>
        {auditores.length === 0 && (
          <p className="hint">Nenhum auditor cadastrado. Adicione nomes em “Gerenciar Auditores”.</p>
        )}
        {a.equipe.map((m) => (
          <div className="row-item" key={m.id}>
            <SelectField
              label="Nome"
              value={m.auditorId}
              onChange={(v) => setMembro(m.id, { auditorId: v })}
              options={opcoesAuditores}
            />
            <SelectField
              label="Função"
              value={m.funcao}
              onChange={(v) => setMembro(m.id, { funcao: v })}
              options={FUNCOES_EQUIPE}
            />
            <button className="icon-btn danger" title="Excluir auditor" onClick={() => removerMembro(m.id)}>
              <X size={18} />
            </button>
          </div>
        ))}
        <button className="btn btn-outline add-btn" onClick={adicionarMembro}>
          <Plus size={16} /> Adicionar auditor
        </button>
      </section>

      {/* Box 4 */}
      <section className="card">
        <h2 className="card-title">Representante auditado</h2>
        {a.representantes.map((r) => (
          <div className="row-item" key={r.id}>
            <Field label="Nome">
              <input
                className="input"
                value={r.nome}
                placeholder="Nome do representante"
                onChange={(e) => setRep(r.id, { nome: e.target.value })}
              />
            </Field>
            <SelectField
              label="Função na Auditoria"
              value={r.funcao}
              onChange={(v) => setRep(r.id, { funcao: v })}
              options={FUNCOES_REPRESENTANTE}
            />
            <button className="icon-btn danger" title="Excluir representante" onClick={() => removerRep(r.id)}>
              <X size={18} />
            </button>
          </div>
        ))}
        <button className="btn btn-outline add-btn" onClick={adicionarRep}>
          <Plus size={16} /> Adicionar representante
        </button>
      </section>
    </div>
  );
}
