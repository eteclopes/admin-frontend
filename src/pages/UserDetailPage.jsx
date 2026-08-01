import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, ErrorBox, Loading } from '../components/UI';
import { adminApi } from '../lib/adminApi';
import { errorMessage } from '../lib/api';
import { formatDate, formatMoneyFromCents, initials } from '../lib/format';
import { useAuth } from '../context/AuthContext';

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentAdmin } = useAuth();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setError('');
    try { setUser((await adminApi.user(id)).data.user); }
    catch { setError('Não foi possível carregar esta conta.'); }
  }
  useEffect(() => { load(); }, [id]);

  async function action(key, callback, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(key); setNotice(''); setError('');
    try { await callback(); await load(); setNotice('Alteração concluída com sucesso.'); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(''); }
  }

  async function deleteAccount() {
    const confirmation = window.prompt(
      `Esta ação excluirá permanentemente a conta e todos os dados vinculados.\n\nDigite o e-mail ${user.email} para confirmar:`
    );
    if (confirmation?.trim().toLowerCase() !== user.email.toLowerCase()) {
      if (confirmation !== null) setError('O e-mail de confirmação não corresponde à conta.');
      return;
    }
    setBusy('delete'); setNotice(''); setError('');
    try {
      await adminApi.deleteUser(user.id);
      navigate('/users', { replace: true, state: { notice: 'Usuário excluído com sucesso.' } });
    } catch (requestError) {
      setError(errorMessage(requestError));
      setBusy('');
    }
  }

  if (!user && !error) return <Loading label="Carregando conta..." />;
  if (!user) return <ErrorBox message={error} onRetry={load} />;
  const counts = user._count;

  return <div className="page-stack">
    <Link className="back-link" to="/users"><Icon name="arrowLeft" size={17}/> Voltar para usuários</Link>
    <section className="profile-header panel"><div className="avatar xlarge">{initials(user.name)}</div><div className="profile-main"><span className="eyebrow">Conta #{user.id}</span><h1>{user.name}</h1><p>{user.email}</p><div className="badge-row"><Badge tone={user.plan === 'pro' ? 'success' : 'neutral'}>{user.plan === 'pro' ? 'Plano Pro' : 'Plano Básico'}</Badge><Badge tone={user.role === 'admin' ? 'warning' : 'neutral'}>{user.role === 'admin' ? 'Administrador' : 'Usuário'}</Badge></div></div><div className="profile-dates"><span>Criada em <strong>{formatDate(user.createdAt)}</strong></span><span>Atualizada em <strong>{formatDate(user.updatedAt)}</strong></span></div></section>
    {notice && <div className="success-box">{notice}</div>}{error && <ErrorBox message={error} />}
    <div className="detail-grid">
      <section className="panel"><div className="panel-heading"><div><h2>Administração da conta</h2><p>Ações registradas na auditoria</p></div></div><div className="action-list"><div><div><strong>Plano da conta</strong><span>{user.plan === 'pro' ? `Pro ativo · origem: ${user.planSource}` : 'Conceda acesso a todos os recursos do Plano Pro'}</span></div><button className={`btn ${user.plan === 'pro' ? 'btn-danger-soft' : 'btn-primary'}`} disabled={busy} onClick={() => action('plan', () => adminApi.setPlan(user.id, user.plan === 'pro' ? 'basic' : 'pro'), `Alterar esta conta para o Plano ${user.plan === 'pro' ? 'Básico' : 'Pro'}?`)}>{busy === 'plan' ? 'Salvando...' : user.plan === 'pro' ? 'Voltar ao Básico' : 'Conceder Plano Pro'}</button></div><div><div><strong>Permissão administrativa</strong><span>Acesso ao painel separado</span></div><button className="btn btn-secondary" disabled={busy || String(currentAdmin.id) === String(user.id)} onClick={() => action('role', () => adminApi.setRole(user.id, user.role === 'admin' ? 'user' : 'admin'), `${user.role === 'admin' ? 'Remover' : 'Conceder'} acesso administrativo?`)}>{busy === 'role' ? 'Salvando...' : user.role === 'admin' ? 'Remover acesso' : 'Tornar administrador'}</button></div><div><div><strong>Sessões ativas</strong><span>Desconecta todos os dispositivos no próximo refresh</span></div><button className="btn btn-danger-soft" disabled={busy} onClick={() => action('sessions', () => adminApi.revokeSessions(user.id), 'Revogar todas as sessões desta conta?')}>{busy === 'sessions' ? 'Revogando...' : 'Revogar sessões'}</button></div><div className="danger-action"><div><strong>Excluir usuário</strong><span>Remove permanentemente a conta e todos os dados vinculados</span></div><button className="btn btn-danger" disabled={busy || String(currentAdmin.id) === String(user.id)} onClick={deleteAccount}>{busy === 'delete' ? 'Excluindo...' : 'Excluir usuário'}</button></div></div></section>
      <section className="panel"><div className="panel-heading"><div><h2>Uso da plataforma</h2><p>Contagens operacionais, sem valores financeiros</p></div></div><div className="count-grid">{[['Meses', counts.months],['Receitas', counts.incomes],['Despesas', counts.expenses],['Cartões', counts.cards],['Dívidas', counts.debts],['Metas', counts.goals],['Reservas', counts.savingsBuckets],['Compras', counts.billingPurchases]].map(([label,value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></section>
    </div>
    <section className="panel"><div className="panel-heading"><div><h2>Compras recentes</h2><p>Últimas transações do plano</p></div></div>{user.billingPurchases.length ? <div className="table-scroll"><table><thead><tr><th>Status</th><th>Valor</th><th>Criada</th><th>Pagamento</th></tr></thead><tbody>{user.billingPurchases.map((item) => <tr key={item.id}><td><Badge tone={item.status === 'paid' ? 'success' : item.status === 'refunded' ? 'warning' : 'neutral'}>{item.status}</Badge></td><td>{formatMoneyFromCents(item.amountTotal, item.currency)}</td><td>{formatDate(item.createdAt, true)}</td><td>{formatDate(item.paidAt, true)}</td></tr>)}</tbody></table></div> : <p className="panel-empty">Nenhuma compra registrada.</p>}</section>
  </div>;
}
