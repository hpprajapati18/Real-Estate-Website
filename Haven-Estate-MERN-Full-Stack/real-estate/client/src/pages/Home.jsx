import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import api from '../services/api.js';

const categories = [
  { label: 'Apartments', value: 'apartment', icon: 'bi-building', text: 'Modern city living' },
  { label: 'Villas', value: 'villa', icon: 'bi-house-door', text: 'Space, privacy & calm' },
  { label: 'Commercial', value: 'commercial', icon: 'bi-briefcase', text: 'Built for business' },
  { label: 'Plots', value: 'plot', icon: 'bi-map', text: 'Build your vision' },
];

export default function Home() {
  const [properties, setProperties] = useState([]);

  useEffect(() => {
    api
      .get('/properties', { params: { featured: true, limit: 6 } })
      .then(({ data }) => setProperties(data.properties))
      .catch(() => setProperties([]));
  }, []);

  return (
    <>
      <section className="hero-section">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="container position-relative">
          <div className="row align-items-center min-vh-hero g-5">
            <div className="col-lg-7 hero-content">
              <span className="eyebrow"><i className="bi bi-stars" /> Better places, thoughtfully found</span>
              <h1>Find a home that<br />feels <em>like you.</em></h1>
              <p>
                Explore verified homes and investment spaces with local experts, clear details, and a search that respects your time.
              </p>
              <div className="d-flex flex-wrap gap-4 hero-trust">
                <span><strong>2.4K+</strong> verified properties</span>
                <span><strong>98%</strong> happy buyers</span>
                <span><strong>4.9</strong> <i className="bi bi-star-fill" /> agent rating</span>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="hero-visual">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=90"
                  alt="Modern luxury home interior"
                />
                <div className="hero-float-card float-price">
                  <span>New in Ahmedabad</span>
                  <strong>From ₹72 lakh</strong>
                </div>
                <div className="hero-float-card float-agent">
                  <span className="float-agent-icon"><i className="bi bi-shield-check" /></span>
                  <div><strong>Verified listings</strong><span>Checked by local experts</span></div>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-search-holder"><SearchBar /></div>
        </div>
      </section>

      <section className="section-space category-section">
        <div className="container">
          <div className="section-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
            <div>
              <span className="eyebrow simple">Explore by lifestyle</span>
              <h2>What are you looking for?</h2>
            </div>
            <Link className="text-link" to="/properties">View all properties <i className="bi bi-arrow-up-right" /></Link>
          </div>
          <div className="row g-3 g-lg-4 mt-3">
            {categories.map((category) => (
              <div className="col-6 col-lg-3" key={category.value}>
                <Link className="category-card" to={`/properties?propertyType=${category.value}`}>
                  <span className="category-icon"><i className={`bi ${category.icon}`} /></span>
                  <div><h3>{category.label}</h3><p>{category.text}</p></div>
                  <i className="bi bi-arrow-up-right category-arrow" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space featured-section">
        <div className="container">
          <div className="section-heading text-center mx-auto">
            <span className="eyebrow simple">Handpicked for you</span>
            <h2>Homes worth discovering</h2>
            <p>Standout spaces selected for their location, design, and long-term value.</p>
          </div>
          <div className="row g-4 mt-4">
            {properties.map((property) => (
              <div className="col-md-6 col-xl-4" key={property._id}><PropertyCard property={property} /></div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link className="btn btn-primary btn-lg rounded-pill px-4" to="/properties">
              Explore all homes <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-space process-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="process-image-wrap">
                <img
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=85"
                  alt="Real estate agent handing keys to a buyer"
                  loading="lazy"
                />
                <div className="experience-badge"><strong>12+</strong><span>years of local expertise</span></div>
              </div>
            </div>
            <div className="col-lg-6 ps-lg-5">
              <span className="eyebrow simple">A simpler way home</span>
              <h2 className="display-section">Guidance at every turn, without the pressure.</h2>
              <p className="lead-copy">From first search to final paperwork, we keep every step clear and every conversation honest.</p>
              <div className="process-list">
                {[
                  ['01', 'Discover', 'Search verified properties with practical, detailed filters.'],
                  ['02', 'Connect', 'Talk directly with a knowledgeable local property agent.'],
                  ['03', 'Visit & decide', 'Schedule a tour and move forward at your own pace.'],
                ].map(([number, title, text]) => (
                  <div className="process-item" key={number}>
                    <span>{number}</span><div><h3>{title}</h3><p>{text}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-5 mb-5">
        <div className="cta-panel">
          <div>
            <span className="eyebrow light">Ready when you are</span>
            <h2>Your next chapter starts with the right address.</h2>
            <p>Browse verified listings or join as an agent to showcase your best properties.</p>
          </div>
          <div className="d-flex flex-wrap gap-3">
            <Link className="btn btn-light btn-lg rounded-pill px-4" to="/properties">Find a property</Link>
            <Link className="btn btn-outline-light btn-lg rounded-pill px-4" to="/register">List a property</Link>
          </div>
        </div>
      </section>
    </>
  );
}
