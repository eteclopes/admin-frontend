import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { status, error, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (status === 'authenticated') return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    await login(email.trim().toLowerCase(), password);
  }

  return (
    <div className="login-page">
      <section className="login-panel">
        <div className="login-brand"><div className="brand-mark large"><Icon name="shield" size={30} /></div><div><strong>FinanceHub</strong><span>Administração segura</span></div></div>
        <div className="login-copy"><span className="eyebrow">Acesso administrativo</span><h1>Controle a operação sem acessar dados financeiros pessoais.</h1><p>Gerencie usuários, planos, compras, sessões e acompanhe a saúde técnica da plataforma.</p></div>
        <div className="login-security"><Icon name="shield" /><span>Permissões verificadas no servidor em cada ação.</span></div>
      </section>
      <section className="login-form-wrap">
        <form className="login-card" onSubmit={submit}>
          <div><span className="eyebrow">Bem-vindo</span><h2>Entrar no painel</h2><p>Use uma conta com o papel de administrador.</p></div>
          {error && <div className="form-error">{error}</div>}
          <label>E-mail<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@exemplo.com" /></label>
          <label>Senha<input type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" /></label>
          <button className="btn btn-primary btn-large" disabled={status === 'loading'}>{status === 'loading' ? 'Validando acesso...' : 'Entrar com segurança'}</button>
          <small>Contas comuns são recusadas mesmo com a senha correta.</small>
        </form>
      </section>
    </div>
  );
}
