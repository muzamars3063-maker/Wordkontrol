import { Navigate, useLocation } from 'react-router-dom';
import { homeForRole, useAuth } from '../lib/auth.jsx';

// Har rol faqat o'z sahifasini ko'radi. roles: ruxsat berilgan rollar ro'yxati.
// Kirmagan odam -> /kirish. Boshqa rol -> o'z bosh sahifasiga yo'naltiriladi.
// Bu faqat ekran uchun: haqiqiy himoya firestore.rules da.
export default function RequireRole({ roles, children }) {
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
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/kirish" replace state={{ from }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return children;
}
