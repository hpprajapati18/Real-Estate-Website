import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SearchBar({ compact = false, initial = {} }) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    search: initial.search || '',
    listingType: initial.listingType || 'sale',
    propertyType: initial.propertyType || '',
  });

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <form className={`hero-search ${compact ? 'compact' : ''}`} onSubmit={submit}>
      <div className="search-field search-main">
        <i className="bi bi-geo-alt" />
        <div>
          <label htmlFor="hero-location">Location or keyword</label>
          <input
            id="hero-location"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
            placeholder="Ahmedabad, villa, river view…"
          />
        </div>
      </div>
      <div className="search-field">
        <i className="bi bi-key" />
        <div>
          <label htmlFor="hero-listing">Looking to</label>
          <select
            id="hero-listing"
            value={filters.listingType}
            onChange={(event) => setFilters({ ...filters, listingType: event.target.value })}
          >
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>
      </div>
      <div className="search-field">
        <i className="bi bi-house-door" />
        <div>
          <label htmlFor="hero-type">Property type</label>
          <select
            id="hero-type"
            value={filters.propertyType}
            onChange={(event) => setFilters({ ...filters, propertyType: event.target.value })}
          >
            <option value="">Any type</option>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="house">House</option>
            <option value="plot">Plot</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>
      </div>
      <button className="btn btn-primary search-submit" type="submit">
        <i className="bi bi-search" /><span>Search</span>
      </button>
    </form>
  );
}
