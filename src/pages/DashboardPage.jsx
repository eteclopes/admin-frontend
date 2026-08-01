import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../lib/adminApi';
import { formatDate, formatMoneyFromCents, initials } from '../lib/format';
import { Badge, ErrorBox, Loading } from '../components/UI';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try { setData((await adminApi.overview()).data); }
    catch { setError('Não foi possível carregar os indicadores.'); }
  };
  useEffect(() => { load(); }, []);

  const maxSignups = useMemo(() => Math.max(1, ...(data?.signups || []).map((item) => item.value)), [data]);
  if (!data && !error) return <Loading label="Carregando visão geral..." />;
  if (!data) return <ErrorBox message={error} onRetry={load} />;
  const m = data.metrics;

  const cards = [
    ['Usuários cadastrados', m.totalUsers, `${m.newUsers30Days} novos em 30 dias`],
    ['Contas Pro ativas', m.proUsers, `${m.basicUsers} contas no Básico`],
    ['Receita confirmada', formatMoneyFromCents(m.revenueCents), `${m.paidPurchases} compras pagas`],
    ['Compras pendentes', m.pendingPurchases, `${m.openMonths} meses abertos`],
  ];

  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">Resumo operacional</span><h1>Visão geral</h1><p>Acompanhe crescimento, planos e atividade recente da plataforma.</p></div></div>
    <section className="metric-grid">{cards.map(([title, value, detail]) => <article className="metric-card" key={title}><span>{title}</span><strong>{value}</strong><small>{detail}</small></article>)}</section>
    <section className="dashboard-grid">
      <article className="panel chart-panel"><div className="panel-heading"><div><h2>Novos usuários</h2><p>Últimos 30 dias</p></div><Badge tone="success">{m.newUsers30Days} cadastros</Badge></div><div className="bar-chart" aria-label="Cadastros diários">{data.signups.map((item, index) => <div className="bar-column" key={item.date} title={`${formatDate(item.date)}: ${item.value}`}><div className="bar" style={{ height: `${Math.max(4, item.value / maxSignups * 100)}%` }} /><span>{index % 5 === 0 ? item.date.slice(8) : ''}</span></div>)}</div></article>
      <article className="panel"><div className="panel-heading"><div><h2>Distribuição de planos</h2><p>Base atual</p></div></div><div className="plan-ring-wrap"><div className="plan-ring" style={{ '--pro-share': `${m.totalUsers ? m.proUsers / m.totalUsers * 100 : 0}%` }}><div><strong>{m.totalUsers ? Math.round(m.proUsers / m.totalUsers * 100) : 0}%</strong><span>Pro</span></div></div><div className="legend"><span><i className="dot pro" />Pro <strong>{m.proUsers}</strong></span><span><i className="dot basic" />Básico <strong>{m.basicUsers}</strong></span><span><i className="dot admin" />Administradores <strong>{m.adminUsers}</strong></span></div></div></article>
    </section>
    <section className="panel"><div className="panel-heading"><div><h2>Cadastros recentes</h2><p>Últimas contas criadas</p></div></div><div className="recent-list">{data.recentUsers.map((user) => <div className="recent-user" key={user.id}><div className="avatar">{initials(user.name)}</div><div><strong>{user.name}</strong><span>{user.email}</span></div><div className="recent-meta"><Badge tone={user.plan === 'pro' ? 'success' : 'neutral'}>{user.plan === 'pro' ? 'Pro' : 'Básico'}</Badge><small>{formatDate(user.createdAt)}</small></div></div>)}</div></section>
  </div>;
}
