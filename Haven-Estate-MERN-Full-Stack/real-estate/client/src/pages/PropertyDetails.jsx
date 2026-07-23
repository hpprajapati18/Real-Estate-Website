import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PropertyMap from '../components/PropertyMap.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatPrice, titleCase } from '../utils/format.js';

export default function PropertyDetails() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { user, favoriteIds, toggleFavorite } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [form, setForm] = useState({ name: '', email: '', phone: '', preferredVisitDate: '', message: '' });

  useEffect(() => {
    setLoading(true);
    api
      .get(`/properties/${identifier}`)
      .then(({ data }) => setProperty(data.property))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [identifier]);

  useEffect(() => {
    if (user) setForm((current) => ({ ...current, name: user.name || '', email: user.email || '', phone: user.phone || '' }));
  }, [user]);

  const handleFavorite = async () => {
    if (!user) return navigate('/login', { state: { from: `/properties/${identifier}` } });
    setSaving(true);
    try {
      await toggleFavorite(property._id);
    } finally {
      setSaving(false);
    }
  };

  const submitInquiry = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const { data } = await api.post('/inquiries', { ...form, propertyId: property._id });
      setFeedback({ type: 'success', message: data.message });
      setForm((current) => ({ ...current, preferredVisitDate: '', message: '' }));
    } catch (requestError) {
      setFeedback({ type: 'danger', message: getErrorMessage(requestError) });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Opening property…" />;
  if (error || !property) {
    return <div className="container section-space"><div className="empty-state"><span className="empty-icon"><i className="bi bi-house-x" /></span><h2>Property unavailable</h2><p>{error || 'This property could not be found.'}</p><Link className="btn btn-primary" to="/properties">Browse other properties</Link></div></div>;
  }

  const images = property.images?.length ? property.images : [{ url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=80', alt: property.title }];
  const saved = favoriteIds.includes(property._id);

  return (
    <>
      <section className="details-head">
        <div className="container py-4">
          <nav aria-label="breadcrumb"><ol className="breadcrumb small mb-3"><li className="breadcrumb-item"><Link to="/">Home</Link></li><li className="breadcrumb-item"><Link to="/properties">Properties</Link></li><li className="breadcrumb-item active" aria-current="page">{property.title}</li></ol></nav>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
            <div>
              <div className="d-flex flex-wrap gap-2 mb-2"><span className="detail-chip primary">For {property.listingType}</span><span className="detail-chip">{titleCase(property.propertyType)}</span>{property.featured && <span className="detail-chip gold"><i className="bi bi-stars" /> Featured</span>}</div>
              <h1>{property.title}</h1>
              <p><i className="bi bi-geo-alt-fill" /> {property.location.address}, {property.location.city}, {property.location.state}</p>
            </div>
            <div className="detail-price-block"><span>Asking price</span><strong>{formatPrice(property.price, property.listingType)}</strong></div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className={`property-gallery ${images.length === 1 ? 'single' : ''}`}>
          <button type="button" className="gallery-main" onClick={() => setSelectedImage(images[0].url)}><img src={images[0].url} alt={images[0].alt || property.title} /></button>
          {images.length > 1 && <div className="gallery-side">{images.slice(1, 3).map((image, index) => <button type="button" onClick={() => setSelectedImage(image.url)} key={image._id || image.url}><img src={image.url} alt={image.alt || `${property.title} ${index + 2}`} /></button>)}</div>}
          <button type="button" className="view-gallery-btn" onClick={() => setSelectedImage(images[0].url)}><i className="bi bi-grid-3x3-gap" /> View {images.length} photos</button>
        </div>
      </section>

      <section className="section-space pt-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              <div className="property-facts">
                {property.propertyType !== 'plot' && <><div><i className="bi bi-door-open" /><span><strong>{property.bedrooms}</strong> Bedrooms</span></div><div><i className="bi bi-droplet" /><span><strong>{property.bathrooms}</strong> Bathrooms</span></div></>}
                <div><i className="bi bi-bounding-box" /><span><strong>{Number(property.area).toLocaleString('en-IN')}</strong> Sq ft</span></div>
                <div><i className="bi bi-sofa" /><span><strong>{titleCase(property.furnished)}</strong> Furnishing</span></div>
              </div>

              <div className="detail-section">
                <span className="eyebrow simple">About this property</span><h2>A closer look</h2><p className="property-description">{property.description}</p>
              </div>

              <div className="detail-section">
                <span className="eyebrow simple">Included</span><h2>Amenities & features</h2>
                <div className="amenity-grid">{property.amenities?.map((amenity) => <div key={amenity}><i className="bi bi-check2-circle" /> {amenity}</div>)}</div>
              </div>

              {property.nearbyPlaces?.length > 0 && <div className="detail-section"><span className="eyebrow simple">The neighbourhood</span><h2>Nearby places</h2><div className="nearby-list">{property.nearbyPlaces.map((place) => <div key={place}><i className="bi bi-pin-map" /><span>{place}</span></div>)}</div></div>}

              <div className="detail-section"><span className="eyebrow simple">Location</span><h2>Explore the neighbourhood</h2><p className="mb-4">The map shows the listing's supplied coordinates. Confirm the exact address with the agent before visiting.</p><PropertyMap property={property} /></div>
            </div>

            <div className="col-lg-4">
              <div className="contact-card sticky-lg-top">
                <div className="agent-summary">
                  {property.agent?.avatar ? <img src={property.agent.avatar} alt={property.agent.name} /> : <span className="large-avatar">{property.agent?.name?.charAt(0)}</span>}
                  <div><span>Listed by</span><h3>{property.agent?.name || 'Haven agent'}</h3><p><i className="bi bi-patch-check-fill" /> Verified property agent</p></div>
                </div>
                <div className="agent-direct-actions">
                  <a className="btn btn-outline-primary" href={`tel:${property.agent?.phone || ''}`}><i className="bi bi-telephone" /> Call</a>
                  <a className="btn btn-outline-primary" href={`mailto:${property.agent?.email || ''}`}><i className="bi bi-envelope" /> Email</a>
                </div>
                <hr />
                <h3 className="inquiry-title">Schedule a visit</h3>
                <p className="small text-secondary">Share a convenient time and the agent will confirm your visit.</p>
                {feedback.message && <div className={`alert alert-${feedback.type} py-2 small`}>{feedback.message}</div>}
                <form onSubmit={submitInquiry}>
                  <div className="mb-3"><label className="form-label" htmlFor="inquiry-name">Name</label><input id="inquiry-name" className="form-control" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
                  <div className="row g-2 mb-3"><div className="col-6"><label className="form-label" htmlFor="inquiry-email">Email</label><input id="inquiry-email" className="form-control" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div><div className="col-6"><label className="form-label" htmlFor="inquiry-phone">Phone</label><input id="inquiry-phone" className="form-control" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div></div>
                  <div className="mb-3"><label className="form-label" htmlFor="visit-date">Preferred date</label><input id="visit-date" className="form-control" type="date" min={new Date().toISOString().split('T')[0]} value={form.preferredVisitDate} onChange={(event) => setForm({ ...form, preferredVisitDate: event.target.value })} /></div>
                  <div className="mb-3"><label className="form-label" htmlFor="inquiry-message">Message</label><textarea id="inquiry-message" className="form-control" rows="3" minLength="10" required value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="I would like to know more…" /></div>
                  <button className="btn btn-primary w-100 py-2" type="submit" disabled={submitting}>{submitting ? <><span className="spinner-border spinner-border-sm me-2" />Sending…</> : <>Request a visit <i className="bi bi-arrow-right ms-1" /></>}</button>
                </form>
                <button className={`btn save-detail-btn w-100 mt-2 ${saved ? 'saved' : ''}`} type="button" onClick={handleFavorite} disabled={saving}><i className={`bi ${saved ? 'bi-heart-fill' : 'bi-heart'}`} /> {saved ? 'Saved to favorites' : 'Save this property'}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedImage && <div className="image-lightbox" role="dialog" aria-modal="true" onClick={() => setSelectedImage(null)}><button type="button" onClick={() => setSelectedImage(null)} aria-label="Close gallery"><i className="bi bi-x-lg" /></button><img src={selectedImage} alt={property.title} onClick={(event) => event.stopPropagation()} /></div>}
    </>
  );
}
