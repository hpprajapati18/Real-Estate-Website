import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to={user.role === 'agent' ? '/agent' : '/'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const loggedInUser = await login(form);
      navigate(location.state?.from || (loggedInUser.role === 'agent' ? '/agent' : '/'), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const useDemo = (role) => setForm(role === 'agent' ? { email: 'agent@havenestate.com', password: 'Agent@123' } : { email: 'buyer@havenestate.com', password: 'Buyer@123' });

  return (
    <section className="auth-page">
      <div className="auth-art login-art"><div className="auth-art-content"><span className="eyebrow light">Welcome back</span><h1>Your next move begins here.</h1><p>Return to saved homes, visit requests, and fresh opportunities selected for you.</p><div className="auth-quote"><i className="bi bi-quote" /><p>Haven made the search feel less like a transaction and more like finding our place.</p><span>— The Patel family</span></div></div></div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <Link className="back-link" to="/"><i className="bi bi-arrow-left" /> Back to home</Link>
          <span className="eyebrow simple">Member access</span><h2>Log in to Haven</h2><p className="auth-intro">Enter your details to continue your property journey.</p>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <div className="mb-3"><label className="form-label" htmlFor="email">Email address</label><div className="input-icon"><i className="bi bi-envelope" /><input id="email" className="form-control" type="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></div></div>
            <div className="mb-2"><label className="form-label" htmlFor="password">Password</label><div className="password-field input-icon"><i className="bi bi-lock" /><input id="password" className="form-control" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label="Toggle password visibility"><i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} /></button></div></div>
            <button className="btn btn-primary w-100 py-3 mt-4" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm me-2" />Logging in…</> : 'Log in'}</button>
          </form>
          <div className="demo-login-box"><span>Quick demo access</span><div className="d-flex gap-2 mt-2"><button className="btn btn-sm btn-outline-primary flex-fill" type="button" onClick={() => useDemo('buyer')}><i className="bi bi-person" /> Buyer</button><button className="btn btn-sm btn-outline-primary flex-fill" type="button" onClick={() => useDemo('agent')}><i className="bi bi-briefcase" /> Agent</button></div></div>
          <p className="auth-switch">New to Haven? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
    </section>
  );
}
