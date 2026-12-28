import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import RequireRole from './components/RequireRole.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import { PageStub } from './components/ui.jsx';
import { useAuth } from './lib/auth.jsx';
import Landing from './pages/landing/Landing.jsx';
import Login from './pages/auth/Login.jsx';
import SignupCompany from './pages/auth/SignupCompany.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminTemplates from './pages/admin/AdminTemplates.jsx';
import TasksBoard from './pages/tasks/TasksBoard.jsx';
import TasksList from './pages/tasks/TasksList.jsx';
import StubPage from './pages/StubPage.jsx';
import NotFound from './pages/NotFound.jsx';

function RequireAuth({ children }) {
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
  return children;
}

// Marshrutlar:
// - /, /kirish, /kompaniya-ochish, /parolni-tiklash — hamma uchun ochiq.
// - /admin/* — faqat admin roli (Muzaffar bo'limi).
// - /panel — faqat direktor roli (Ismatilla bo'limi).
// - /ish — faqat xodim roli (Asadbek bo'limi).
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/kirish" element={<Login />} />
      <Route
        path="/kirish/qr"
        element={
          <StubPage
            title="QR orqali parolsiz kirish"
            owner="Ibrohim"
            home="/kirish"
            homeLabel="Kirish sahifasiga"
          />
        }
      />
      <Route path="/kompaniya-ochish" element={<SignupCompany />} />
      <Route path="/parolni-tiklash" element={<ForgotPassword />} />

      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="shablonlar" element={<AdminTemplates />} />
        <Route path="vazifalar" element={<PageStub title="Barcha vazifalar" owner="Azizbek" />} />
        <Route path="ish-vaqtlari" element={<PageStub title="Ish vaqtlari" owner="Asadbek" />} />
        <Route
          path="foydalanuvchilar"
          element={<PageStub title="Foydalanuvchilar" owner="Ibrohim" />}
        />
        <Route
          path="kompaniyalar"
          element={<PageStub title="Kompaniyalar va to'lovlar" owner="Mubina" />}
        />
        <Route path="ball-qoidalari" element={<PageStub title="Ball qoidalari" owner="Kamronbek" />} />
        <Route path="elonlar" element={<PageStub title="E'lonlar va jurnal" owner="Ismatilla" />} />
      </Route>

      <Route
        path="/vazifalar"
        element={
          <RequireAuth>
            <TasksBoard />
          </RequireAuth>
        }
      />
      <Route
        path="/vazifalar/royxat"
        element={
          <RequireAuth>
            <TasksList />
          </RequireAuth>
        }
      />

      <Route
        path="/panel"
        element={
          <RequireRole role="direktor">
            <StubPage
              title="Direktor paneli va katta ekran"
              owner="Ismatilla"
              home="/"
              homeLabel="Bosh sahifaga"
              withSession
            />
          </RequireRole>
        }
      />
      <Route
        path="/ish"
        element={
          <RequireRole role="xodim">
            <StubPage
              title="Mening kunim"
              owner="Asadbek"
              home="/"
              homeLabel="Bosh sahifaga"
              withSession
            />
          </RequireRole>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
