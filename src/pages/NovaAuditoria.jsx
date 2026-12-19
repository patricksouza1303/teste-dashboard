import { useState } from 'react';
import { Save, FilePlus2 } from 'lucide-react';
import { useApp, novaAuditoria } from '../context/AppContext.jsx';
import PlanoAuditoria from './auditoria/PlanoAuditoria.jsx';
import Cronograma from './auditoria/Cronograma.jsx';
import Checklist from './auditoria/Checklist.jsx';
import Conclusao from './auditoria/Conclusao.jsx';
import Relatorio from './auditoria/Relatorio.jsx';

const ABAS = [
  { id: 'plano', label: 'Plano de Auditoria' },
  { id: 'cronograma', label: 'Cronograma' },
  { id: 'checklist', label: 'Checklist' },
  { id: 'conclusao', label: 'Conclusão' },
  { id: 'relatorio', label: 'Relatório' },
];

export default function NovaAuditoria() {
  const { auditoria, setAuditoria, salvarNoHistorico } = useApp();
  const [aba, setAba] = useState('plano');
  const [salvo, setSalvo] = useState(false);

  const salvar = () => {
    salvarNoHistorico();
    setSalvo(true);
    setTimeout(() => setSalvo(false), 2000);
  };

  const nova = () => {
    if (window.confirm('Iniciar uma nova auditoria? Os dados não salvos no histórico serão perdidos.')) {
      setAuditoria(novaAuditoria());
      setAba('plano');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Nova Auditoria</h1>
          <p className="muted">{auditoria.cliente || 'Cliente não informado'}{auditoria.norma ? ` · ${auditoria.norma}` : ''}</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={nova}>
            <FilePlus2 size={16} /> Nova
          </button>
          <button className="btn btn-primary" onClick={salvar}>
            <Save size={16} /> {salvo ? 'Salvo!' : 'Salvar'}
          </button>
        </div>
      </div>

      <div className="tabs-grid">
        {ABAS.map((a) => (
          <button
            key={a.id}
            className={`tab-card ${aba === a.id ? 'active' : ''}`}
            onClick={() => setAba(a.id)}
          >
            {a.label}
          </button>
        ))}
      </div>

      {aba === 'plano' && <PlanoAuditoria />}
      {aba === 'cronograma' && <Cronograma />}
      {aba === 'checklist' && <Checklist />}
      {aba === 'conclusao' && <Conclusao />}
      {aba === 'relatorio' && <Relatorio />}
    </div>
  );
}
