import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Empty, ErrorBox, Loading, Pagination } from '../components/UI';
import { adminApi } from '../lib/adminApi';
import { formatDate, formatMoneyFromCents } from '../lib/format';

const tone = (status) => status === 'paid' ? 'success' : status === 'refunded' ? 'warning' : status === 'failed' ? 'danger' : 'neutral';

export default function BillingPage() {
  const [filters, setFilters] = useState({ search: '', status: '', page: 1, pageSize: 25 });
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  async function load() { setLoading(true); setError(''); try { const params=Object.fromEntries(Object.entries(filters).filter(([,v])=>v!=='')); setData((await adminApi.billing(params)).data); } catch { setError('Não foi possível carregar as compras.'); } finally { setLoading(false); } }
  useEffect(() => { const timer=setTimeout(load,250); return()=>clearTimeout(timer); }, [filters.search, filters.status, filters.page]);
  const setFilter=(key,value)=>setFilters((old)=>({...old,[key]:value,page:key==='page'?value:1}));
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">Stripe e planos</span><h1>Compras</h1><p>Acompanhe o estado dos checkouts registrados pelo backend.</p></div></div><section className="panel filters"><div className="search-field"><Icon name="search" size={18}/><input value={filters.search} onChange={(e)=>setFilter('search',e.target.value)} placeholder="Buscar usuário ou e-mail"/></div><select value={filters.status} onChange={(e)=>setFilter('status',e.target.value)}><option value="">Todos os status</option><option value="pending">Pendente</option><option value="paid">Pago</option><option value="failed">Falhou</option><option value="expired">Expirado</option><option value="refunded">Reembolsado</option></select></section>{error&&<ErrorBox message={error} onRetry={load}/>}<section className="panel table-panel">{loading&&!data?<Loading/>:data?.purchases?.length?<><div className="table-scroll"><table><thead><tr><th>Usuário</th><th>Status</th><th>Valor</th><th>Checkout</th><th>Criada</th><th>Pagamento</th></tr></thead><tbody>{data.purchases.map((item)=><tr key={item.id}><td><div className="stacked-cell"><strong>{item.user.name}</strong><span>{item.user.email}</span></div></td><td><Badge tone={tone(item.status)}>{item.status}</Badge></td><td>{formatMoneyFromCents(item.amountTotal,item.currency)}</td><td><code>{item.checkoutSessionId.slice(0,18)}…</code></td><td>{formatDate(item.createdAt,true)}</td><td>{formatDate(item.paidAt,true)}</td></tr>)}</tbody></table></div><Pagination pagination={data.pagination} onPage={(page)=>setFilter('page',page)}/></>:<Empty/>}</section></div>;
}
