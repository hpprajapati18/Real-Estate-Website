import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer mt-auto">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-5">
            <Link className="brand-mark footer-brand text-decoration-none" to="/">
              <span className="brand-icon"><i className="bi bi-buildings-fill" /></span>
              <span>Haven<span>Estate</span></span>
            </Link>
            <p className="footer-copy mt-3 mb-4">
              Thoughtfully selected homes, trusted local agents, and clear information—everything you need to move with confidence.
            </p>
            <div className="d-flex gap-2">
              {['instagram', 'facebook', 'linkedin', 'twitter-x'].map((icon) => (
                <a className="social-link" href="#" aria-label={icon} key={icon}><i className={`bi bi-${icon}`} /></a>
              ))}
            </div>
          </div>
          <div className="col-6 col-lg-2 offset-lg-1">
            <h6>Explore</h6>
            <ul className="list-unstyled footer-links">
              <li><Link to="/properties">All properties</Link></li>
              <li><Link to="/properties?listingType=sale">Buy a home</Link></li>
              <li><Link to="/properties?listingType=rent">Rent a home</Link></li>
              <li><Link to="/register">Join Haven</Link></li>
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Property</h6>
            <ul className="list-unstyled footer-links">
              <li><Link to="/properties?propertyType=apartment">Apartments</Link></li>
              <li><Link to="/properties?propertyType=villa">Villas</Link></li>
              <li><Link to="/properties?propertyType=commercial">Commercial</Link></li>
              <li><Link to="/properties?propertyType=plot">Plots</Link></li>
            </ul>
          </div>
          <div className="col-lg-2">
            <h6>Contact</h6>
            <ul className="list-unstyled footer-links">
              <li><a href="mailto:hello@havenestate.com">hello@havenestate.com</a></li>
              <li><a href="tel:+919876543210">+91 98765 43210</a></li>
              <li>Ahmedabad, Gujarat</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2 pt-4 mt-5">
          <span>© {new Date().getFullYear()} Haven Estate. Portfolio demonstration project.</span>
          <span>Built with React, Express, MongoDB & Leaflet</span>
        </div>
      </div>
    </footer>
  );
}
