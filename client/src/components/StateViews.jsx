export function LoadingView() {
  return (
    <div className="state-view" role="status">
      <div className="spinner" aria-hidden="true" />
      <p>Loading your stockroom…</p>
    </div>
  );
}

export function ErrorView({ message, onRetry }) {
  return (
    <div className="state-view state-error" role="alert">
      <h2>We could not load the inventory</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
