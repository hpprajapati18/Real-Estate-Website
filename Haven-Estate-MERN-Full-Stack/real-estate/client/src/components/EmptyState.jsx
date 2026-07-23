import { Link } from 'react-router-dom';

export default function EmptyState({
  icon = 'bi-house-heart',
  title = 'Nothing here yet',
  text = 'Try changing your filters or explore more properties.',
  actionLabel = 'Browse properties',
  actionTo = '/properties',
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><i className={`bi ${icon}`} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {actionLabel && <Link className="btn btn-primary rounded-pill px-4" to={actionTo}>{actionLabel}</Link>}
    </div>
  );
}
