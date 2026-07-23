import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice, titleCase } from '../utils/format.js';

export default function PropertyCard({ property }) {
  const { user, favoriteIds, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const saved = favoriteIds.includes(property._id);
  const image = property.images?.[0]?.url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80';

  const handleFavorite = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: `/properties/${property.slug || property._id}` } });
      return;
    }
    setSaving(true);
    try {
      await toggleFavorite(property._id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="property-card h-100">
      <Link className="property-image-wrap" to={`/properties/${property.slug || property._id}`}>
        <img src={image} alt={property.images?.[0]?.alt || property.title} loading="lazy" />
        <span className="listing-badge">For {property.listingType}</span>
        {property.featured && <span className="featured-badge"><i className="bi bi-stars" /> Featured</span>}
        <button
          className={`favorite-btn ${saved ? 'saved' : ''}`}
          type="button"
          onClick={handleFavorite}
          disabled={saving}
          aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
        >
          <i className={`bi ${saved ? 'bi-heart-fill' : 'bi-heart'}`} />
        </button>
      </Link>
      <div className="property-card-body">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span className="property-type">{titleCase(property.propertyType)}</span>
          <span className="property-price">{formatPrice(property.price, property.listingType)}</span>
        </div>
        <h3><Link to={`/properties/${property.slug || property._id}`}>{property.title}</Link></h3>
        <p className="property-location"><i className="bi bi-geo-alt" /> {property.location?.address}, {property.location?.city}</p>
        <div className="property-features">
          {property.propertyType !== 'plot' && (
            <>
              <span><i className="bi bi-door-open" /> {property.bedrooms} beds</span>
              <span><i className="bi bi-droplet" /> {property.bathrooms} baths</span>
            </>
          )}
          <span><i className="bi bi-bounding-box" /> {Number(property.area).toLocaleString('en-IN')} sq ft</span>
        </div>
      </div>
    </article>
  );
}
