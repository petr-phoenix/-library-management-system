import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const TOKEN_STORAGE_KEY = 'library_access_token';
const USER_STORAGE_KEY = 'library_user';

function readAuthSnapshot() {
  if (typeof window === 'undefined') {
    return { isAuthenticated: false, user: null };
  }

  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token || !token.trim()) {
    return { isAuthenticated: false, user: null };
  }

  try {
    const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);
    return {
      isAuthenticated: true,
      user: rawUser ? JSON.parse(rawUser) : null,
    };
  } catch {
    return { isAuthenticated: true, user: null };
  }
}

export default function Navbar() {
  const { count } = useReadingList();
  const location = useLocation();
  const navigate = useNavigate();
  const [auth, setAuth] = useState(readAuthSnapshot);

  // Sync auth state across route transitions and cross-tab storage changes
  useEffect(() => {
    setAuth(readAuthSnapshot());
  }, [location.pathname]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (
        event.key === TOKEN_STORAGE_KEY ||
        event.key === USER_STORAGE_KEY ||
        event.key === null
      ) {
        setAuth(readAuthSnapshot());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setAuth({ isAuthenticated: false, user: null });
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand-link">
          Library Catalog
        </Link>

        <nav aria-label="Primary navigation" className="nav-links">
          <NavLink to="/" end>
            Browse Books
          </NavLink>

          <NavLink to="/book-space">Book a Space</NavLink>

          <NavLink to="/reading-list" className="reading-list-link">
            Reading List{' '}
            <span
              className="reading-list-badge"
              aria-label={`${count} books in reading list`}
            >
              ({count})
            </span>
          </NavLink>

          {auth.isAuthenticated ? (
            <div className="nav-auth-group">
              {auth.user?.name && (
                <span className="nav-user-name">{auth.user.name}</span>
              )}
              <button
                type="button"
                className="btn-secondary nav-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth-group">
              <NavLink to="/login">Sign In</NavLink>
              <NavLink to="/register">Register</NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}