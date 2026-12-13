/**
 * StateFeedback — Composition wrapper for loading skeletons, error alerts, and empty states.
 */
function StateFeedback({
  loading = false,
  error = null,
  isEmpty = false,
  skeletonCount = 4,
  emptyIcon = "🍽️",
  emptyTitle = "Nothing here yet",
  emptyMessage = "",
  onRetry,
  emptyAction,
  children,
}) {
  if (loading) {
    return (
      <div className="skeleton-grid" role="status" aria-label="Loading content">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className="skeleton-card" aria-hidden="true">
            <div className="skeleton-card__media" />
            <div className="skeleton-card__body">
              <div className="skeleton-line skeleton-line--lg" />
              <div className="skeleton-line skeleton-line--md" />
              <div className="skeleton-line skeleton-line--sm" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state" role="alert">
        <span className="empty-state__icon" aria-hidden="true">⚠️</span>
        <h3>Unable to load data</h3>
        <p>{error}</p>
        {onRetry && (
          <button type="button" className="btn-primary" onClick={onRetry}>
            ↻ Try Again
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">{emptyIcon}</span>
        <h3>{emptyTitle}</h3>
        {emptyMessage && <p>{emptyMessage}</p>}
        {emptyAction}
      </div>
    );
  }

  return children;
}

export default StateFeedback;
