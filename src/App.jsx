import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AdminLayout from './layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import UserDetailPage from './pages/UserDetailPage';
import BillingPage from './pages/BillingPage';
import AuditPage from './pages/AuditPage';
import SystemPage from './pages/SystemPage';
import { Loading } from './components/UI';

function Protected() {
  const { status } = useAuth();
  if (status === 'loading') return <div className="boot-screen"><Loading label="Validando sessão administrativa..." /></div>;
  return status === 'authenticated' ? <AdminLayout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return <Routes><Route path="/login" element={<LoginPage/>}/><Route element={<Protected/>}><Route index element={<DashboardPage/>}/><Route path="users" element={<UsersPage/>}/><Route path="users/:id" element={<UserDetailPage/>}/><Route path="billing" element={<BillingPage/>}/><Route path="audit" element={<AuditPage/>}/><Route path="system" element={<SystemPage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
