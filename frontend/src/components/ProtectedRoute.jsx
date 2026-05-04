import { Navigate, useLocation } from 'react-router-dom';
import useScanStore from '../store/useScanStore';

/**
 * Wraps a route — redirects to /login if not authenticated.
 * Saves the attempted URL so we can redirect back after login.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, token } = useScanStore();
  const location = useLocation();

  // Allow demo token through
  const isAllowed = isAuthenticated && token;

  if (!isAllowed) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
