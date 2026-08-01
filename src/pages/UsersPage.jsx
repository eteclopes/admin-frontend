import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../components/Icon';
import { adminApi } from '../lib/adminApi';
import { formatDate, initials } from '../lib/format';
import { Badge, Empty, ErrorBox, Loading, Pagination } from '../components/UI';

export default function UsersPage() {
  const location = useLocation();
  const [filters, setFilters] = useState({ search: '', plan: '', role: '', page: 1, pageSize: 25 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true); setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
      setData((await adminApi.users(params)).data);
    } catch { setError('Não foi possível carregar os usuários.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [filters.search, filters.plan, filters.role, filters.page]);
  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value, page: key === 'page' ? value : 1 }));

  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">Contas</span><h1>Usuários</h1><p>Consulte contas e gerencie permissões e planos sem visualizar lançamentos financeiros.</p></div></div>
    {location.state?.notice && <div className="success-box">{location.state.notice}</div>}
    <section className="panel filters"><div className="search-field"><Icon name="search" size={18}/><input value={filters.search} onChange={(e) => setFilter('search', e.target.value)} placeholder="Buscar por nome ou e-mail" /></div><select value={filters.plan} onChange={(e) => setFilter('plan', e.target.value)}><option value="">Todos os planos</option><option value="basic">Básico</option><option value="pro">Pro</option></select><select value={filters.role} onChange={(e) => setFilter('role', e.target.value)}><option value="">Todos os papéis</option><option value="user">Usuário</option><option value="admin">Administrador</option></select></section>
    {error && <ErrorBox message={error} onRetry={load} />}
    <section className="panel table-panel">{loading && !data ? <Loading /> : data?.users?.length ? <><div className="table-scroll"><table><thead><tr><th>Usuário</th><th>Plano</th><th>Papel</th><th>Uso</th><th>Cadastro</th><th /></tr></thead><tbody>{data.users.map((user) => <tr key={user.id}><td><div className="user-cell"><div className="avatar small">{initials(user.name)}</div><div><strong>{user.name}</strong><span>{user.email}</span></div></div></td><td><Badge tone={user.plan === 'pro' ? 'success' : 'neutral'}>{user.plan === 'pro' ? 'Pro' : 'Básico'}</Badge></td><td><Badge tone={user.role === 'admin' ? 'warning' : 'neutral'}>{user.role === 'admin' ? 'Admin' : 'Usuário'}</Badge></td><td><span className="usage-copy">{user._count.months} meses · {user._count.cards} cartões</span></td><td>{formatDate(user.createdAt)}</td><td><Link className="row-link" to={`/users/${user.id}`}>Abrir <Icon name="chevron" size={16}/></Link></td></tr>)}</tbody></table></div><Pagination pagination={data.pagination} onPage={(page) => setFilter('page', page)} /></> : <Empty />}</section>
  </div>;
}
