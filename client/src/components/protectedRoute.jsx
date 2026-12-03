import { Navigate, useLocation } from 'react-router-dom';

const TOKEN_STORAGE_KEY = 'library_access_token';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
      : null;

  if (!token || !token.trim()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}