import { Navigate, useLocation } from 'react-router-dom';
import { homeForRole, useAuth } from '../lib/auth.jsx';

// Har rol faqat o'z sahifasini ko'radi.
// Kirmagan odam -> /kirish. Boshqa rol -> o'z bosh sahifasiga yo'naltiriladi.
export default function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--bg)] text-sm text-[var(--muted)]">
        Yuklanmoqda...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/kirish" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== role) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return children;
}
