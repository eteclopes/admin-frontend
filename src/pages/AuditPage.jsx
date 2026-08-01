import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Empty, ErrorBox, Loading, Pagination } from '../components/UI';
import { adminApi } from '../lib/adminApi';
import { formatDate } from '../lib/format';

export default function AuditPage() {
  const [filters,setFilters]=useState({search:'',entity:'',action:'',page:1,pageSize:25}); const [data,setData]=useState(null); const [error,setError]=useState(''); const [loading,setLoading]=useState(true);
  async function load(){setLoading(true);setError('');try{const params=Object.fromEntries(Object.entries(filters).filter(([,v])=>v!==''));setData((await adminApi.audit(params)).data);}catch{setError('Não foi possível carregar a auditoria.');}finally{setLoading(false);}}
  useEffect(()=>{const timer=setTimeout(load,250);return()=>clearTimeout(timer);},[filters.search,filters.entity,filters.action,filters.page]);
  const setFilter=(key,value)=>setFilters((old)=>({...old,[key]:value,page:key==='page'?value:1}));
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">Rastreabilidade</span><h1>Auditoria</h1><p>Eventos técnicos e administrativos sem copiar valores ou descrições financeiras.</p></div></div><section className="panel filters filters-wide"><div className="search-field"><Icon name="search" size={18}/><input value={filters.search} onChange={(e)=>setFilter('search',e.target.value)} placeholder="Buscar ação, entidade ou usuário"/></div><input value={filters.entity} onChange={(e)=>setFilter('entity',e.target.value)} placeholder="Entidade exata"/><input value={filters.action} onChange={(e)=>setFilter('action',e.target.value)} placeholder="Ação exata"/></section>{error&&<ErrorBox message={error} onRetry={load}/>}<section className="panel table-panel">{loading&&!data?<Loading/>:data?.logs?.length?<><div className="table-scroll"><table><thead><tr><th>Data</th><th>Responsável</th><th>Entidade</th><th>Ação</th><th>ID afetado</th></tr></thead><tbody>{data.logs.map((log)=><tr key={log.id}><td>{formatDate(log.createdAt,true)}</td><td><div className="stacked-cell"><strong>{log.user.name}</strong><span>{log.user.email}</span></div></td><td><Badge tone={log.entity.startsWith('admin')?'warning':'neutral'}>{log.entity}</Badge></td><td><code>{log.action}</code></td><td>#{log.entityId}</td></tr>)}</tbody></table></div><Pagination pagination={data.pagination} onPage={(page)=>setFilter('page',page)}/></>:<Empty/>}</section></div>;
}
