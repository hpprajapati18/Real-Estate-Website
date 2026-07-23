import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '', avatar: '', bio: '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '', bio: user.bio || '' });
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      await updateProfile(profile);
      setFeedback({ type: 'success', message: 'Profile updated successfully.' });
    } catch (error) {
      setFeedback({ type: 'danger', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const { data } = await api.patch('/auth/password', password);
      localStorage.setItem('haven_token', data.token);
      setPassword({ currentPassword: '', newPassword: '' });
      setFeedback({ type: 'success', message: 'Password changed successfully.' });
    } catch (error) {
      setFeedback({ type: 'danger', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section-space profile-page">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="profile-card text-center">
              {profile.avatar ? <img className="profile-avatar" src={profile.avatar} alt={user.name} /> : <span className="profile-avatar fallback">{user.name.charAt(0)}</span>}
              <h1>{user.name}</h1><p>{user.email}</p><span className="role-badge"><i className="bi bi-patch-check-fill" /> {user.role}</span>
              <hr />
              <div className="profile-links"><Link to="/favorites"><i className="bi bi-heart" /> Saved properties</Link>{['agent', 'admin'].includes(user.role) && <Link to="/agent"><i className="bi bi-speedometer2" /> Agent dashboard</Link>}</div>
            </div>
          </div>
          <div className="col-lg-8">
            {feedback.message && <div className={`alert alert-${feedback.type}`}>{feedback.message}</div>}
            <div className="settings-card">
              <div className="settings-head"><span className="settings-icon"><i className="bi bi-person-gear" /></span><div><h2>Profile details</h2><p>Keep your contact information up to date.</p></div></div>
              <form onSubmit={saveProfile}><div className="row g-3"><div className="col-md-6"><label className="form-label" htmlFor="profile-name">Full name</label><input id="profile-name" className="form-control" required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></div><div className="col-md-6"><label className="form-label" htmlFor="profile-phone">Phone</label><input id="profile-phone" className="form-control" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></div><div className="col-12"><label className="form-label" htmlFor="profile-avatar">Avatar image URL</label><input id="profile-avatar" className="form-control" type="url" value={profile.avatar} onChange={(event) => setProfile({ ...profile, avatar: event.target.value })} placeholder="https://…" /></div><div className="col-12"><label className="form-label" htmlFor="profile-bio">Short bio</label><textarea id="profile-bio" className="form-control" rows="3" maxLength="400" value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} /></div></div><button className="btn btn-primary mt-4" disabled={saving}>Save profile</button></form>
            </div>
            <div className="settings-card mt-4">
              <div className="settings-head"><span className="settings-icon"><i className="bi bi-shield-lock" /></span><div><h2>Security</h2><p>Choose a unique password with at least 8 characters.</p></div></div>
              <form onSubmit={changePassword}><div className="row g-3"><div className="col-md-6"><label className="form-label" htmlFor="current-password">Current password</label><input id="current-password" className="form-control" type="password" required value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} /></div><div className="col-md-6"><label className="form-label" htmlFor="new-password">New password</label><input id="new-password" className="form-control" type="password" minLength="8" required value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} /></div></div><button className="btn btn-outline-primary mt-4" disabled={saving}>Change password</button></form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
