import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import api, { getErrorMessage } from '../services/api.js';

const initialForm = {
  title: '', description: '', price: '', listingType: 'sale', propertyType: 'apartment',
  address: '', city: 'Ahmedabad', state: 'Gujarat', postalCode: '', longitude: '72.5714', latitude: '23.0225',
  bedrooms: '2', bathrooms: '2', area: '', furnished: 'unfurnished', possessionStatus: 'ready-to-move',
  amenities: '', nearbyPlaces: '', imageUrls: '', featured: false, published: true,
};

export default function PropertyForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    api.get('/properties/agent/mine').then(({ data }) => {
      const property = data.properties.find((item) => item._id === id);
      if (!property) throw new Error('Property not found in your listings');
      setForm({
        title: property.title, description: property.description, price: property.price,
        listingType: property.listingType, propertyType: property.propertyType,
        address: property.location.address, city: property.location.city, state: property.location.state,
        postalCode: property.location.postalCode || '', longitude: property.location.coordinates?.[0] ?? '', latitude: property.location.coordinates?.[1] ?? '',
        bedrooms: property.bedrooms, bathrooms: property.bathrooms, area: property.area,
        furnished: property.furnished, possessionStatus: property.possessionStatus,
        amenities: property.amenities?.join(', ') || '', nearbyPlaces: property.nearbyPlaces?.join(', ') || '',
        imageUrls: '', featured: property.featured, published: property.published,
      });
      setExistingImages(property.images || []);
    }).catch((requestError) => setError(getErrorMessage(requestError))).finally(() => setLoading(false));
  }, [id, isEditing]);

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const removeExistingImage = async (imageId) => {
    if (existingImages.length <= 1) return setError('A property must keep at least one image. Upload a new image first.');
    try {
      const { data } = await api.delete(`/properties/${id}/images/${imageId}`);
      setExistingImages(data.images);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      listingType: form.listingType,
      propertyType: form.propertyType,
      location: {
        address: form.address,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        coordinates: [Number(form.longitude), Number(form.latitude)],
      },
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
      furnished: form.furnished,
      possessionStatus: form.possessionStatus,
      amenities: form.amenities,
      nearbyPlaces: form.nearbyPlaces,
      featured: form.featured,
      published: form.published,
    };
    const urlImages = form.imageUrls.split('\n').map((value) => value.trim()).filter(Boolean);
    if (urlImages.length) payload.images = urlImages;

    try {
      const { data } = isEditing ? await api.patch(`/properties/${id}`, payload) : await api.post('/properties', payload);
      const propertyId = data.property._id;
      if (files.length) {
        const uploadData = new FormData();
        files.forEach((file) => uploadData.append('images', file));
        await api.post(`/properties/${propertyId}/images`, uploadData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      navigate('/agent');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading listing…" />;

  return (
    <section className="section-space property-form-page pt-5">
      <div className="container form-container">
        <Link className="back-link" to="/agent"><i className="bi bi-arrow-left" /> Back to dashboard</Link>
        <div className="form-page-head"><div><span className="eyebrow simple">Agent listing editor</span><h1>{isEditing ? 'Edit property' : 'Add a new property'}</h1><p>Accurate details and strong photography create better-quality inquiries.</p></div><span className="form-progress"><i className="bi bi-shield-check" /> Secure listing</span></div>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="listing-form-card"><div className="form-card-heading"><span>01</span><div><h2>Property basics</h2><p>Start with the details buyers see first.</p></div></div><div className="row g-3"><div className="col-12"><label className="form-label" htmlFor="title">Listing title</label><input id="title" className="form-control" name="title" minLength="5" maxLength="120" required value={form.title} onChange={update} placeholder="e.g. Sunlit 3 BHK near SG Highway" /></div><div className="col-12"><label className="form-label" htmlFor="description">Description</label><textarea id="description" className="form-control" name="description" rows="5" minLength="30" required value={form.description} onChange={update} placeholder="Describe the space, highlights, neighbourhood, and ideal buyer…" /><small>{form.description.length}/4000 characters</small></div><div className="col-md-4"><label className="form-label" htmlFor="listingType">Purpose</label><select id="listingType" className="form-select" name="listingType" value={form.listingType} onChange={update}><option value="sale">For sale</option><option value="rent">For rent</option></select></div><div className="col-md-4"><label className="form-label" htmlFor="propertyType">Property type</label><select id="propertyType" className="form-select" name="propertyType" value={form.propertyType} onChange={update}><option value="apartment">Apartment</option><option value="villa">Villa</option><option value="house">House</option><option value="plot">Plot</option><option value="commercial">Commercial</option></select></div><div className="col-md-4"><label className="form-label" htmlFor="price">Price (₹)</label><input id="price" className="form-control" type="number" min="0" name="price" required value={form.price} onChange={update} placeholder="12500000" /></div></div></div>

          <div className="listing-form-card"><div className="form-card-heading"><span>02</span><div><h2>Location</h2><p>Help visitors understand where the property sits.</p></div></div><div className="row g-3"><div className="col-12"><label className="form-label" htmlFor="address">Street / locality</label><input id="address" className="form-control" name="address" required value={form.address} onChange={update} placeholder="Sindhu Bhavan Road, Bodakdev" /></div><div className="col-md-4"><label className="form-label" htmlFor="city">City</label><input id="city" className="form-control" name="city" required value={form.city} onChange={update} /></div><div className="col-md-4"><label className="form-label" htmlFor="state">State</label><input id="state" className="form-control" name="state" required value={form.state} onChange={update} /></div><div className="col-md-4"><label className="form-label" htmlFor="postalCode">Postal code</label><input id="postalCode" className="form-control" name="postalCode" value={form.postalCode} onChange={update} /></div><div className="col-md-6"><label className="form-label" htmlFor="latitude">Latitude</label><input id="latitude" className="form-control" type="number" step="any" min="-90" max="90" name="latitude" required value={form.latitude} onChange={update} /></div><div className="col-md-6"><label className="form-label" htmlFor="longitude">Longitude</label><input id="longitude" className="form-control" type="number" step="any" min="-180" max="180" name="longitude" required value={form.longitude} onChange={update} /></div></div></div>

          <div className="listing-form-card"><div className="form-card-heading"><span>03</span><div><h2>Space & features</h2><p>Add the practical details used by search filters.</p></div></div><div className="row g-3"><div className="col-6 col-md-3"><label className="form-label" htmlFor="bedrooms">Bedrooms</label><input id="bedrooms" className="form-control" type="number" min="0" name="bedrooms" required value={form.bedrooms} onChange={update} /></div><div className="col-6 col-md-3"><label className="form-label" htmlFor="bathrooms">Bathrooms</label><input id="bathrooms" className="form-control" type="number" min="0" name="bathrooms" required value={form.bathrooms} onChange={update} /></div><div className="col-6 col-md-3"><label className="form-label" htmlFor="area">Area (sq ft)</label><input id="area" className="form-control" type="number" min="1" name="area" required value={form.area} onChange={update} /></div><div className="col-6 col-md-3"><label className="form-label" htmlFor="furnished">Furnishing</label><select id="furnished" className="form-select" name="furnished" value={form.furnished} onChange={update}><option value="furnished">Furnished</option><option value="semi-furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option></select></div><div className="col-md-6"><label className="form-label" htmlFor="possessionStatus">Possession</label><select id="possessionStatus" className="form-select" name="possessionStatus" value={form.possessionStatus} onChange={update}><option value="ready-to-move">Ready to move</option><option value="under-construction">Under construction</option></select></div><div className="col-md-6"><label className="form-label" htmlFor="amenities">Amenities (comma separated)</label><input id="amenities" className="form-control" name="amenities" value={form.amenities} onChange={update} placeholder="Pool, Gym, Security, EV charging" /></div><div className="col-12"><label className="form-label" htmlFor="nearbyPlaces">Nearby places (comma separated)</label><input id="nearbyPlaces" className="form-control" name="nearbyPlaces" value={form.nearbyPlaces} onChange={update} placeholder="School – 5 min, Hospital – 8 min" /></div></div></div>

          <div className="listing-form-card"><div className="form-card-heading"><span>04</span><div><h2>Photography</h2><p>Add up to 8 JPG, PNG, or WebP files (maximum 5 MB each), or use hosted image URLs.</p></div></div>{existingImages.length > 0 && <div className="existing-images mb-4">{existingImages.map((image) => <div key={image._id}><img src={image.url} alt={image.alt} /><button type="button" onClick={() => removeExistingImage(image._id)} aria-label="Remove image"><i className="bi bi-x" /></button></div>)}</div>}<div className="row g-3"><div className="col-md-6"><label className="upload-zone" htmlFor="images"><i className="bi bi-cloud-arrow-up" /><strong>Select property photos</strong><span>{files.length ? `${files.length} file(s) selected` : 'JPG, PNG or WebP · up to 8 files'}</span><input id="images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setFiles(Array.from(event.target.files).slice(0, 8))} /></label></div><div className="col-md-6"><label className="form-label" htmlFor="imageUrls">Or image URLs (one per line)</label><textarea id="imageUrls" className="form-control" name="imageUrls" rows="5" value={form.imageUrls} onChange={update} placeholder={'https://example.com/front.jpg\nhttps://example.com/living-room.jpg'} /></div></div></div>

          <div className="listing-form-card"><div className="form-card-heading"><span>05</span><div><h2>Publishing</h2><p>Choose how the listing appears on the marketplace.</p></div></div><div className="publish-options"><label><input type="checkbox" name="published" checked={form.published} onChange={update} /><span><i className="bi bi-broadcast" /><strong>Publish listing</strong><small>Visible in public search results</small></span></label><label><input type="checkbox" name="featured" checked={form.featured} onChange={update} /><span><i className="bi bi-stars" /><strong>Feature listing</strong><small>Highlight on the home page</small></span></label></div></div>

          <div className="form-submit-bar"><Link className="btn btn-light" to="/agent">Cancel</Link><button className="btn btn-primary btn-lg" disabled={saving}>{saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving property…</> : <>{isEditing ? 'Save changes' : 'Publish property'} <i className="bi bi-arrow-right ms-2" /></>}</button></div>
        </form>
      </div>
    </section>
  );
}
