export function Loading({ label = 'Carregando...' }) {
  return <div className="state-box"><span className="spinner" /> <span>{label}</span></div>;
}

export function Empty({ children = 'Nenhum registro encontrado.' }) {
  return <div className="state-box muted">{children}</div>;
}

export function ErrorBox({ message, onRetry }) {
  return <div className="error-box"><span>{message}</span>{onRetry && <button className="btn btn-ghost" onClick={onRetry}>Tentar novamente</button>}</div>;
}

export function Badge({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="pagination">
      <span>{pagination.total} registros</span>
      <div>
        <button className="btn btn-ghost" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Anterior</button>
        <span className="page-number">{pagination.page} / {pagination.totalPages}</span>
        <button className="btn btn-ghost" disabled={pagination.page >= pagination.totalPages} onClick={() => onPage(pagination.page + 1)}>Próxima</button>
      </div>
    </div>
  );
}
