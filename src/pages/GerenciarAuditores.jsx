import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp, uid } from '../context/AppContext.jsx';

export default function GerenciarAuditores() {
  const { auditores, setAuditores } = useApp();
  const [nome, setNome] = useState('');

  const adicionar = (e) => {
    e.preventDefault();
    const n = nome.trim();
    if (!n) return;
    setAuditores((l) => [...l, { id: uid(), nome: n }]);
    setNome('');
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Gerenciar Auditores</h1>
          <p className="muted">Os nomes cadastrados aqui aparecem na Equipe de Auditoria.</p>
        </div>
      </div>

      <section className="card">
        <h2 className="card-title">Adicionar auditor</h2>
        <form className="row-item" onSubmit={adicionar}>
          <label className="field">
            <span className="field-label">Nome</span>
            <input className="input" value={nome} placeholder="Nome completo" onChange={(e) => setNome(e.target.value)} />
          </label>
          <button className="btn btn-primary" type="submit"><Plus size={16} /> Adicionar</button>
        </form>
      </section>

      <section className="card">
        <h2 className="card-title">Auditores cadastrados ({auditores.length})</h2>
        {auditores.length === 0 && <p className="hint">Nenhum auditor cadastrado.</p>}
        <ul className="list">
          {auditores.map((a) => (
            <li key={a.id}>
              <input
                className="input"
                value={a.nome}
                onChange={(e) => setAuditores((l) => l.map((x) => (x.id === a.id ? { ...x, nome: e.target.value } : x)))}
              />
              <button
                className="icon-btn danger"
                title="Excluir"
                onClick={() => setAuditores((l) => l.filter((x) => x.id !== a.id))}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
