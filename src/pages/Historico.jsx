import { FolderOpen, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Historico({ onAbrir }) {
  const { historico, setHistorico, setAuditoria } = useApp();

  const abrir = (item) => {
    setAuditoria(item);
    onAbrir();
  };

  const excluir = (id) => {
    if (window.confirm('Excluir esta auditoria do histórico?')) {
      setHistorico((h) => h.filter((x) => x.id !== id));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Histórico</h1>
          <p className="muted">Auditorias salvas</p>
        </div>
      </div>

      {historico.length === 0 ? (
        <div className="card empty">Nenhuma auditoria salva ainda. Use “Salvar” em Nova Auditoria.</div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Data da auditoria</th>
                <th>Norma</th>
                <th>Salva em</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {historico.map((h) => (
                <tr key={h.id}>
                  <td>{h.cliente || '—'}</td>
                  <td>{h.data || '—'}</td>
                  <td>{h.norma ? `${h.norma}${h.area ? ` (${h.area})` : ''}` : '—'}</td>
                  <td>{new Date(h.salvaEm).toLocaleString('pt-BR')}</td>
                  <td className="row-actions">
                    <button className="icon-btn" title="Abrir" onClick={() => abrir(h)}><FolderOpen size={16} /></button>
                    <button className="icon-btn danger" title="Excluir" onClick={() => excluir(h.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
