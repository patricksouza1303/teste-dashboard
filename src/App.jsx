import { useState } from 'react';
import { ClipboardPlus, History, Users, LogOut, Menu, Sun, Moon } from 'lucide-react';
import { useApp } from './context/AppContext.jsx';
import NovaAuditoria from './pages/NovaAuditoria.jsx';
import Historico from './pages/Historico.jsx';
import GerenciarAuditores from './pages/GerenciarAuditores.jsx';

const MENU = [
  { id: 'nova', label: 'Nova Auditoria', icon: ClipboardPlus },
  { id: 'historico', label: 'Histórico', icon: History },
  { id: 'auditores', label: 'Gerenciar Auditores', icon: Users },
];

export default function App() {
  const { theme, toggleTheme } = useApp();
  const [pagina, setPagina] = useState('nova');
  const [menuAberto, setMenuAberto] = useState(true);

  const sair = () => {
    // TODO: vincular ao logout da plataforma
    console.log('Sair clicado');
  };

  return (
    <div className={`layout ${menuAberto ? '' : 'menu-fechado'}`}>
      <header className="topbar">
        <div className="topbar-left">
          <button
            className="icon-btn ghost"
            onClick={() => setMenuAberto((v) => !v)}
            title={menuAberto ? 'Esconder menu' : 'Mostrar menu'}
          >
            <Menu size={20} />
          </button>
          <a className="logo" href="#" onClick={(e) => { e.preventDefault(); setPagina('nova'); }}>
            <span className="logo-check" aria-hidden="true">✓</span>
            4Q-SGI
          </a>
        </div>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          aria-label="Alternar tema"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      <aside className="sidebar">
        <nav className="sidebar-nav">
          {MENU.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${pagina === id ? 'active' : ''}`}
              onClick={() => setPagina(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="nav-item logout" onClick={sair}>
          <LogOut size={18} />
          <span>Sair</span>
        </button>
      </aside>

      <main className="content">
        {pagina === 'nova' && <NovaAuditoria />}
        {pagina === 'historico' && <Historico onAbrir={() => setPagina('nova')} />}
        {pagina === 'auditores' && <GerenciarAuditores />}
      </main>
    </div>
  );
}
