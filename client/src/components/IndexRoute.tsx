import { useAuth } from '../context/AuthContext';
import Dashboard from '../pages/Dashboard';
import SuperAdminDashboard from '../pages/SuperAdminDashboard';

export default function IndexRoute() {
  const { user } = useAuth();
  return user?.isSuperAdmin ? <SuperAdminDashboard /> : <Dashboard />;
}