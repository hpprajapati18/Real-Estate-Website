import { useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function Favorites() {
  const { favoriteIds } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/favorites')
      .then(({ data }) => setFavorites(data.favorites))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setFavorites((current) => current.filter((property) => favoriteIds.includes(property._id)));
  }, [favoriteIds]);

  return (
    <>
      <section className="page-hero compact-hero"><div className="container"><span className="eyebrow light">Your personal shortlist</span><h1>Saved properties</h1><p>Keep the homes you love close while you compare your options.</p></div></section>
      <section className="section-space">
        <div className="container">
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? <LoadingSpinner label="Loading your saved homes…" /> : favorites.length ? <div className="row g-4">{favorites.map((property) => <div className="col-md-6 col-xl-4" key={property._id}><PropertyCard property={property} /></div>)}</div> : <EmptyState icon="bi-heart" title="Your shortlist is waiting" text="Tap the heart on any listing to save it here." />}
        </div>
      </section>
    </>
  );
}
