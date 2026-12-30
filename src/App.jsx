import { Navigate, Route, Routes } from 'react-router-dom';
import RequireRole from './components/RequireRole.jsx';
import CompanyLayout from './components/CompanyLayout.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import { MANAGER_ROLES, WORKER_ROLES, isManager } from './lib/roles.js';
import { useAuth } from './lib/auth.jsx';
import Landing from './pages/landing/Landing.jsx';
import Login from './pages/auth/Login.jsx';
import SignupCompany from './pages/auth/SignupCompany.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import QrJoin from './pages/QrJoin.jsx';
import DesignSystem from './pages/DesignSystem.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminTemplates from './pages/admin/AdminTemplates.jsx';
import AdminTasks from './pages/admin/AdminTasks.jsx';
import AdminTime from './pages/time/AdminTime.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminCompanies from './pages/admin/AdminCompanies.jsx';
import AdminPointRules from './pages/admin/AdminPointRules.jsx';
import AdminNews from './pages/admin/AdminNews.jsx';
import DirectorPanel from './pages/company/DirectorPanel.jsx';
import BigScreen from './pages/company/BigScreen.jsx';
import CompanyNews from './pages/company/CompanyNews.jsx';
import CompanySettings from './pages/company/CompanySettings.jsx';
import TasksBoard from './pages/tasks/TasksBoard.jsx';
import TasksList from './pages/tasks/TasksList.jsx';
import TaskDetail from './pages/company/TaskDetail.jsx';
import TeamPage from './pages/company/TeamPage.jsx';
import Rating from './pages/company/Rating.jsx';
import MyDay from './pages/time/MyDay.jsx';
import WorkCamera from './pages/time/WorkCamera.jsx';
import Subscription from './pages/billing/Subscription.jsx';
import Goals from './pages/goals/Goals.jsx';

const only = (roles, element) => <RequireRole roles={roles}>{element}</RequireRole>;

// /vazifalar: har rolni o'z doskasiga olib boradi.
function BoardRedirect() {
  const { user } = useAuth();
  const home = user.role === 'admin' ? '/admin/doska' : isManager(user) ? '/panel/doska' : '/ish/doska';
  return <Navigate to={home} replace />;
}

// Marshrutlar:
// - /, /kirish, /kirish/qr, /kompaniya-ochish, /parolni-tiklash: hamma uchun ochiq.
// - /admin/*: faqat admin.
// - /panel/*: direktor va rahbar. Panel, obuna, katta ekran, e'lonlar va sozlamalar faqat direktorga.
// - /ish/*: xodim. Mehmon faqat o'z kuni va o'z vazifasini ko'radi.
export default function App() {
  return (
    <>
      <WorkCamera />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/kirish" element={<Login />} />
        <Route path="/kirish/qr" element={<QrJoin />} />
        <Route path="/kompaniya-ochish" element={<SignupCompany />} />
        <Route path="/parolni-tiklash" element={<ForgotPassword />} />
        <Route path="/dizayn" element={<DesignSystem />} />

        <Route path="/vazifalar" element={only(['admin', ...MANAGER_ROLES, 'xodim'], <BoardRedirect />)} />

        <Route path="/admin" element={only(['admin'], <AdminLayout />)}>
          <Route index element={<AdminOverview />} />
          <Route path="shablonlar" element={<AdminTemplates />} />
          <Route path="vazifalar" element={<AdminTasks />} />
          <Route path="doska" element={<TasksBoard />} />
          <Route path="doska/royxat" element={<TasksList />} />
          <Route path="ish-vaqtlari" element={<AdminTime />} />
          <Route path="foydalanuvchilar" element={<AdminUsers />} />
          <Route path="kompaniyalar" element={<AdminCompanies />} />
          <Route path="ball-qoidalari" element={<AdminPointRules />} />
          <Route path="elonlar" element={<AdminNews />} />
        </Route>

        <Route path="/panel" element={only(MANAGER_ROLES, <CompanyLayout area="panel" />)}>
          <Route index element={only(['direktor'], <DirectorPanel />)} />
          <Route path="obuna" element={only(['direktor'], <Subscription />)} />
          <Route path="katta-ekran" element={only(['direktor'], <BigScreen />)} />
          <Route path="elonlar" element={only(['direktor'], <CompanyNews />)} />
          <Route path="sozlamalar" element={only(['direktor'], <CompanySettings />)} />
          <Route path="doska" element={<TasksBoard />} />
          <Route path="doska/royxat" element={<TasksList />} />
          <Route path="vazifa/:id" element={<TaskDetail />} />
          <Route path="ish-vaqtlari" element={<AdminTime />} />
          <Route path="jamoa" element={<TeamPage />} />
          <Route path="maqsadlar" element={<Goals />} />
          <Route path="reyting" element={<Rating />} />
        </Route>

        <Route path="/ish" element={only(WORKER_ROLES, <CompanyLayout area="ish" />)}>
          <Route index element={<MyDay />} />
          <Route path="vazifa/:id" element={<TaskDetail />} />
          <Route path="doska" element={only(['xodim'], <TasksBoard />)} />
          <Route path="doska/royxat" element={only(['xodim'], <TasksList />)} />
          <Route path="jamoa" element={only(['xodim'], <TeamPage />)} />
          <Route path="maqsadlar" element={only(['xodim'], <Goals />)} />
          <Route path="reyting" element={only(['xodim'], <Rating />)} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
