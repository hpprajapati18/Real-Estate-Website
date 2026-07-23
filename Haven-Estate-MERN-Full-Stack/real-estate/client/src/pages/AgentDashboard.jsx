import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate, formatPrice, titleCase } from '../utils/format.js';

export default function AgentDashboard() {
  const [tab, setTab] = useState('properties');
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [propertyResponse, inquiryResponse] = await Promise.all([
        api.get('/properties/agent/mine'),
        api.get('/inquiries/agent'),
      ]);
      setProperties(propertyResponse.data.properties);
      setInquiries(inquiryResponse.data.inquiries);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const stats = useMemo(() => ({
    listings: properties.length,
    published: properties.filter((item) => item.published).length,
    inquiries: inquiries.length,
    visits: inquiries.filter((item) => item.status === 'visit-scheduled').length,
  }), [properties, inquiries]);

  const removeProperty = async (property) => {
    if (!window.confirm(`Delete “${property.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/properties/${property._id}`);
      setProperties((current) => current.filter((item) => item._id !== property._id));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const updateInquiry = async (id, status) => {
    try {
      await api.patch(`/inquiries/${id}/status`, { status });
      setInquiries((current) => current.map((item) => (item._id === id ? { ...item, status } : item)));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <section className="dashboard-page section-space pt-5">
      <div className="container">
        <div className="dashboard-header d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div><span className="eyebrow simple">Agent workspace</span><h1>Property command centre</h1><p>Manage listings, follow up with buyers, and keep visits moving.</p></div>
          <Link className="btn btn-primary btn-lg rounded-pill" to="/agent/properties/new"><i className="bi bi-plus-lg me-2" />Add property</Link>
        </div>
        <div className="row g-3 dashboard-stats">
          {[
            ['bi-buildings', stats.listings, 'Total listings', 'forest'],
            ['bi-broadcast', stats.published, 'Live properties', 'blue'],
            ['bi-chat-square-text', stats.inquiries, 'Customer inquiries', 'gold'],
            ['bi-calendar2-check', stats.visits, 'Visits scheduled', 'purple'],
          ].map(([icon, value, label, color]) => <div className="col-6 col-lg-3" key={label}><div className="stat-card"><span className={`stat-icon ${color}`}><i className={`bi ${icon}`} /></span><div><strong>{value}</strong><span>{label}</span></div></div></div>)}
        </div>
        {error && <div className="alert alert-danger mt-4">{error}</div>}
        <div className="dashboard-panel mt-4">
          <div className="dashboard-tabs"><button type="button" className={tab === 'properties' ? 'active' : ''} onClick={() => setTab('properties')}>My properties <span>{properties.length}</span></button><button type="button" className={tab === 'inquiries' ? 'active' : ''} onClick={() => setTab('inquiries')}>Inquiries <span>{inquiries.length}</span></button></div>
          {loading ? <LoadingSpinner label="Preparing your dashboard…" /> : tab === 'properties' ? (
            properties.length ? <div className="table-responsive"><table className="table dashboard-table align-middle"><thead><tr><th>Property</th><th>Price</th><th>Status</th><th>Views</th><th>Updated</th><th className="text-end">Actions</th></tr></thead><tbody>{properties.map((property) => <tr key={property._id}><td><div className="table-property"><img src={property.images?.[0]?.url} alt="" /><div><Link to={`/properties/${property.slug}`}>{property.title}</Link><span>{property.location?.city} · {titleCase(property.propertyType)}</span></div></div></td><td className="fw-semibold">{formatPrice(property.price, property.listingType)}</td><td><span className={`status-pill ${property.published ? 'live' : 'draft'}`}><i className="bi bi-circle-fill" />{property.published ? 'Live' : 'Draft'}</span></td><td>{property.views || 0}</td><td>{formatDate(property.updatedAt)}</td><td><div className="table-actions justify-content-end"><Link className="btn" to={`/agent/properties/${property._id}/edit`} title="Edit"><i className="bi bi-pencil" /></Link><Link className="btn" to={`/properties/${property.slug}`} title="View"><i className="bi bi-eye" /></Link><button className="btn danger" type="button" onClick={() => removeProperty(property)} title="Delete"><i className="bi bi-trash3" /></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state small-state"><span className="empty-icon"><i className="bi bi-building-add" /></span><h3>Add your first property</h3><p>Publish a verified listing and start receiving inquiries.</p><Link className="btn btn-primary" to="/agent/properties/new">Create listing</Link></div>
          ) : inquiries.length ? <div className="inquiry-list">{inquiries.map((inquiry) => <div className="inquiry-row" key={inquiry._id}><div className="inquiry-person"><span>{inquiry.name.charAt(0).toUpperCase()}</span><div><strong>{inquiry.name}</strong><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a><a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a></div></div><div className="inquiry-property"><span>Interested in</span><Link to={inquiry.property ? `/properties/${inquiry.property.slug}` : '#'}>{inquiry.property?.title || 'Removed property'}</Link><p>{inquiry.message}</p>{inquiry.preferredVisitDate && <small><i className="bi bi-calendar3" /> Preferred: {formatDate(inquiry.preferredVisitDate)}</small>}</div><div className="inquiry-status"><label htmlFor={`status-${inquiry._id}`}>Status</label><select id={`status-${inquiry._id}`} className="form-select" value={inquiry.status} onChange={(event) => updateInquiry(inquiry._id, event.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="visit-scheduled">Visit scheduled</option><option value="closed">Closed</option></select><small>{formatDate(inquiry.createdAt)}</small></div></div>)}</div> : <div className="empty-state small-state"><span className="empty-icon"><i className="bi bi-chat-square-text" /></span><h3>No inquiries yet</h3><p>New customer messages will appear here.</p></div>}
        </div>
      </div>
    </section>
  );
}
