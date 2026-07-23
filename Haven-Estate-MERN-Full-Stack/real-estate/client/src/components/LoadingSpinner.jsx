export default function LoadingSpinner({ fullPage = false, label = 'Loading…' }) {
  return (
    <div className={`loading-state ${fullPage ? 'full-page' : ''}`} role="status">
      <div className="spinner-border" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
