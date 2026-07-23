import { Link } from 'react-router-dom';

export default function NotFound() {
  return <section className="not-found-page"><div><span className="not-found-number">404</span><span className="empty-icon"><i className="bi bi-signpost-split" /></span><h1>This address does not exist</h1><p>The page may have moved, but there are plenty of beautiful places still to explore.</p><Link className="btn btn-primary btn-lg rounded-pill px-4" to="/">Return home</Link></div></section>;
}
