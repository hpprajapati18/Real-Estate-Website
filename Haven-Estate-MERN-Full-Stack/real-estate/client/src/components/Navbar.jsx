import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { user, logout, favoriteIds } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top haven-navbar">
      <div className="container">
        <Link className="navbar-brand brand-mark" to="/" aria-label="Haven Estate home">
          <span className="brand-icon"><i className="bi bi-buildings-fill" /></span>
          <span>Haven<span>Estate</span></span>
        </Link>
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav mx-auto gap-lg-2">
            <li className="nav-item"><NavLink className="nav-link" to="/">Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/properties">Properties</NavLink></li>
            {user && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/favorites">
                  Favorites {favoriteIds.length > 0 && <span className="nav-count">{favoriteIds.length}</span>}
                </NavLink>
              </li>
            )}
            {['agent', 'admin'].includes(user?.role) && (
              <li className="nav-item"><NavLink className="nav-link" to="/agent">Agent dashboard</NavLink></li>
            )}
          </ul>
          <div className="d-flex align-items-center gap-2 nav-actions">
            <button
              type="button"
              className="btn icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <i className={`bi ${theme === 'light' ? 'bi-moon-stars' : 'bi-sun'}`} />
            </button>
            {user ? (
              <div className="dropdown">
                <button className="btn user-menu dropdown-toggle" data-bs-toggle="dropdown" type="button">
                  <span className="user-avatar">{user.name?.charAt(0).toUpperCase()}</span>
                  <span className="d-none d-md-inline">{user.name.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg">
                  <li><Link className="dropdown-item" to="/profile"><i className="bi bi-person me-2" />My profile</Link></li>
                  <li><Link className="dropdown-item" to="/favorites"><i className="bi bi-heart me-2" />Saved homes</Link></li>
                  {['agent', 'admin'].includes(user.role) && (
                    <li><Link className="dropdown-item" to="/agent"><i className="bi bi-speedometer2 me-2" />Dashboard</Link></li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" type="button" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2" />Log out</button></li>
                </ul>
              </div>
            ) : (
              <>
                <Link className="btn btn-link text-decoration-none login-link" to="/login">Log in</Link>
                <Link className="btn btn-primary rounded-pill px-3" to="/register">Get started</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
