import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { initials } from '../lib/format';

const links = [
  ['/', 'dashboard', 'Visão geral'],
  ['/users', 'users', 'Usuários'],
  ['/billing', 'billing', 'Compras'],
  ['/audit', 'audit', 'Auditoria'],
  ['/system', 'system', 'Sistema'],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-shell">
      {open && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Icon name="shield" size={23} /></div>
          <div><strong>FinanceHub</strong><span>Administração</span></div>
          <button className="icon-btn mobile-only" onClick={() => setOpen(false)} aria-label="Fechar menu"><Icon name="close" /></button>
        </div>
        <nav className="nav-list">
          {links.map(([to, icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>
              <Icon name={icon} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-profile">
          <div className="avatar">{initials(user?.name)}</div>
          <div className="profile-copy"><strong>{user?.name}</strong><span>{user?.email}</span></div>
          <button className="icon-btn" onClick={logout} title="Sair"><Icon name="logout" /></button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setOpen(true)} aria-label="Abrir menu"><Icon name="menu" /></button>
          <div><span className="eyebrow">Área restrita</span><strong>Painel administrativo</strong></div>
          <span className="secure-pill"><span /> Sessão protegida</span>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
