import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to={user.role === 'agent' ? '/agent' : '/'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must contain at least 8 characters');
    setLoading(true);
    try {
      const registeredUser = await register(form);
      navigate(registeredUser.role === 'agent' ? '/agent' : '/properties');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-art register-art"><div className="auth-art-content"><span className="eyebrow light">Join the community</span><h1>A smarter way to find and list property.</h1><p>Save promising homes, contact trusted agents, or showcase listings from one calm, modern workspace.</p><div className="auth-benefits"><span><i className="bi bi-check-circle-fill" /> Save unlimited favorites</span><span><i className="bi bi-check-circle-fill" /> Schedule property visits</span><span><i className="bi bi-check-circle-fill" /> Agent listing dashboard</span></div></div></div>
      <div className="auth-form-side">
        <div className="auth-form-wrap register-wrap">
          <Link className="back-link" to="/"><i className="bi bi-arrow-left" /> Back to home</Link>
          <span className="eyebrow simple">Free account</span><h2>Create your Haven account</h2><p className="auth-intro">Choose how you plan to use the platform.</p>
          <div className="role-selector mb-4"><button type="button" className={form.role === 'buyer' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'buyer' })}><i className="bi bi-house-heart" /><span><strong>Buyer / tenant</strong><small>Find and save properties</small></span></button><button type="button" className={form.role === 'agent' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'agent' })}><i className="bi bi-briefcase" /><span><strong>Property agent</strong><small>List and manage properties</small></span></button></div>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <div className="row g-3"><div className="col-md-6"><label className="form-label" htmlFor="name">Full name</label><input id="name" className="form-control" required minLength="2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" /></div><div className="col-md-6"><label className="form-label" htmlFor="phone">Phone number</label><input id="phone" className="form-control" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 43210" /></div><div className="col-12"><label className="form-label" htmlFor="register-email">Email address</label><input id="register-email" className="form-control" type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></div><div className="col-12"><label className="form-label" htmlFor="register-password">Password</label><div className="password-field"><input id="register-password" className="form-control" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength="8" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimum 8 characters" /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label="Toggle password visibility"><i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} /></button></div></div></div>
            <button className="btn btn-primary w-100 py-3 mt-4" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account…</> : 'Create account'}</button>
          </form>
          <p className="terms-copy">By continuing, you agree to the demo Terms of Use and Privacy Policy.</p><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </div>
    </section>
  );
}
