import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import api, { getErrorMessage } from '../services/api.js';

const emptyFilters = {
  search: '',
  city: '',
  propertyType: '',
  listingType: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minArea: '',
  furnished: '',
  possessionStatus: '',
  sort: 'newest',
};

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFilters = useMemo(() => ({ ...emptyFilters, ...Object.fromEntries(searchParams) }), [searchParams]);
  const [filters, setFilters] = useState(queryFilters);
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => setFilters(queryFilters), [queryFilters]);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/properties', { params: Object.fromEntries(searchParams) })
      .then(({ data }) => {
        setProperties(data.properties);
        setPagination(data.pagination);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));

  const applyFilters = (event) => {
    event.preventDefault();
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && value !== 'newest' && next.set(key, value));
    if (filters.sort && filters.sort !== 'newest') next.set('sort', filters.sort);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setFilters(emptyFilters);
    setSearchParams({});
  };

  const changePage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', page);
    setSearchParams(next);
    window.scrollTo({ top: 280, behavior: 'smooth' });
  };

  const changeSort = (event) => {
    const next = new URLSearchParams(searchParams);
    if (event.target.value === 'newest') next.delete('sort');
    else next.set('sort', event.target.value);
    next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <>
      <section className="page-hero compact-hero">
        <div className="container">
          <span className="eyebrow light">Curated spaces across Gujarat</span>
          <h1>Find your next property</h1>
          <p>Use practical filters to narrow thousands of possibilities into a shortlist that fits.</p>
        </div>
      </section>
      <section className="section-space pt-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-3">
              <form className="filter-panel sticky-lg-top" onSubmit={applyFilters}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2><i className="bi bi-sliders2 me-2" />Filters</h2>
                  <button type="button" className="btn btn-sm btn-link p-0" onClick={clearFilters}>Clear all</button>
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="search">Keyword</label>
                  <div className="input-icon"><i className="bi bi-search" /><input id="search" className="form-control" name="search" value={filters.search} onChange={updateFilter} placeholder="Villa, river view…" /></div>
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="city">City</label>
                  <select id="city" className="form-select" name="city" value={filters.city} onChange={updateFilter}>
                    <option value="">All cities</option>
                    {['Ahmedabad', 'Vadodara', 'Surat', 'Gandhinagar', 'Rajkot'].map((city) => <option key={city}>{city}</option>)}
                  </select>
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-6"><label className="form-label" htmlFor="listingType">Purpose</label><select id="listingType" className="form-select" name="listingType" value={filters.listingType} onChange={updateFilter}><option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option></select></div>
                  <div className="col-6"><label className="form-label" htmlFor="propertyType">Type</label><select id="propertyType" className="form-select" name="propertyType" value={filters.propertyType} onChange={updateFilter}><option value="">Any type</option><option value="apartment">Apartment</option><option value="villa">Villa</option><option value="house">House</option><option value="plot">Plot</option><option value="commercial">Commercial</option></select></div>
                </div>
                <label className="form-label">Price range (₹)</label>
                <div className="row g-2 mb-3">
                  <div className="col-6"><input aria-label="Minimum price" className="form-control" type="number" min="0" name="minPrice" value={filters.minPrice} onChange={updateFilter} placeholder="Minimum" /></div>
                  <div className="col-6"><input aria-label="Maximum price" className="form-control" type="number" min="0" name="maxPrice" value={filters.maxPrice} onChange={updateFilter} placeholder="Maximum" /></div>
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-6"><label className="form-label" htmlFor="bedrooms">Bedrooms</label><select id="bedrooms" className="form-select" name="bedrooms" value={filters.bedrooms} onChange={updateFilter}><option value="">Any</option>{[1, 2, 3, 4, 5].map((number) => <option value={number} key={number}>{number}+</option>)}</select></div>
                  <div className="col-6"><label className="form-label" htmlFor="bathrooms">Bathrooms</label><select id="bathrooms" className="form-select" name="bathrooms" value={filters.bathrooms} onChange={updateFilter}><option value="">Any</option>{[1, 2, 3, 4].map((number) => <option value={number} key={number}>{number}+</option>)}</select></div>
                </div>
                <div className="mb-3"><label className="form-label" htmlFor="minArea">Minimum area (sq ft)</label><input id="minArea" className="form-control" type="number" min="0" name="minArea" value={filters.minArea} onChange={updateFilter} placeholder="e.g. 1200" /></div>
                <div className="mb-3"><label className="form-label" htmlFor="furnished">Furnishing</label><select id="furnished" className="form-select" name="furnished" value={filters.furnished} onChange={updateFilter}><option value="">Any</option><option value="furnished">Furnished</option><option value="semi-furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option></select></div>
                <div className="mb-4"><label className="form-label" htmlFor="possessionStatus">Availability</label><select id="possessionStatus" className="form-select" name="possessionStatus" value={filters.possessionStatus} onChange={updateFilter}><option value="">Any</option><option value="ready-to-move">Ready to move</option><option value="under-construction">Under construction</option></select></div>
                <button className="btn btn-primary w-100" type="submit">Apply filters</button>
              </form>
            </div>
            <div className="col-lg-9">
              <div className="listing-toolbar d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
                <div><h2>{loading ? 'Finding properties…' : `${pagination.total} properties found`}</h2><p>Verified listings matching your search</p></div>
                <select className="form-select sort-select" value={queryFilters.sort} onChange={changeSort} aria-label="Sort properties">
                  <option value="newest">Newest first</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="area_desc">Largest area</option><option value="popular">Most popular</option>
                </select>
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              {loading ? <LoadingSpinner label="Searching verified properties…" /> : properties.length ? (
                <><div className="row g-4">{properties.map((property) => <div className="col-md-6 col-xl-4" key={property._id}><PropertyCard property={property} /></div>)}</div><Pagination current={pagination.page} pages={pagination.pages} onChange={changePage} /></>
              ) : <EmptyState title="No properties match those filters" text="Clear one or two filters and try again." actionLabel="Clear filters" actionTo="/properties" />}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
