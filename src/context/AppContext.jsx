import { createContext, useContext, useEffect, useState } from 'react';
import { enderecoVazio } from '../utils/endereco.js';
import { cronogramaVazio } from '../data/cronograma.js';

const AppContext = createContext(null);

export const uid = () => Math.random().toString(36).slice(2, 10);

export function novaAuditoria() {
  return {
    id: uid(),
    criadaEm: new Date().toISOString(),
    // Box 1 - Informações iniciais
    cliente: '',
    data: '',
    endereco: enderecoVazio(), // { cep, rua, numero, bairro, cidade, estado }
    // Box 2 - Informações da auditoria
    auditoriaInterna: false,
    cronogramaEnviado: '',
    norma: '',
    area: '',
    metodo: '',
    maisRecursos: '',
    recursosAlocados: '',
    arranjosLogisticos: '',
    arranjosTexto: '',
    reuniaoAbertura: '',
    reuniaoFechamento: '',
    tempoTotal: '',
    // Box 3 / 4
    equipe: [{ id: uid(), auditorId: '', funcao: '' }],
    representantes: [{ id: uid(), nome: '', funcao: '' }],
    // Checklist
    responsaveis: {}, // capituloId -> membro da equipe (id)
    respostas: {}, // perguntaId -> { status, evidencia, anexos, sugestao, sugestaoTexto, auditor, horario }
    // Conclusão
    conclusaoTexto: '',
    conclusaoGerada: '',
    elaboradoPor: '',
    revisadoPor: '',
    // Cronograma (plano de auditoria enviado ao cliente)
    cronograma: cronogramaVazio(),
  };
}

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : typeof initial === 'function' ? initial() : initial;
    } catch {
      return typeof initial === 'function' ? initial() : initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

export function AppProvider({ children }) {
  const [theme, setTheme] = usePersisted('4q-theme', 'light');
  const [auditores, setAuditores] = usePersisted('4q-auditores', []);
  const [auditoria, setAuditoria] = usePersisted('4q-auditoria-atual', novaAuditoria);
  const [historico, setHistorico] = usePersisted('4q-historico', []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const atualizar = (patch) =>
    setAuditoria((a) => ({ ...a, ...(typeof patch === 'function' ? patch(a) : patch) }));

  const salvarNoHistorico = () => {
    setHistorico((h) => [
      { ...auditoria, salvaEm: new Date().toISOString() },
      ...h.filter((x) => x.id !== auditoria.id),
    ]);
  };

  const nomeAuditor = (auditorId) => auditores.find((a) => a.id === auditorId)?.nome || '';

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
        auditores,
        setAuditores,
        auditoria,
        setAuditoria,
        atualizar,
        historico,
        setHistorico,
        salvarNoHistorico,
        nomeAuditor,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
