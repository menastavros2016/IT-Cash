import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import IndexRoute from './components/IndexRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Transactions from './pages/Transactions';
import Shifts from './pages/Shifts';
import FraudAlerts from './pages/FraudAlerts';
import Reconciliation from './pages/Reconciliation';
import SmsParser from './pages/SmsParser';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import OwnerDashboard from './pages/OwnerDashboard';
import WalletManagement from './pages/WalletManagement';
import ManagementPage from './pages/ManagementPage';
import Stores from './pages/Stores';
import TrialRegister from './pages/TrialRegister';
import TransferCenter from './pages/TransferCenter';
import WalletOperations from './pages/WalletOperations';
import CustomerManagement from './pages/CustomerManagement';
import NotificationCenter from './pages/NotificationCenter';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/trial" element={<TrialRegister />} />
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<IndexRoute />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="transfer-center" element={<TransferCenter />} />
            <Route path="transfer-center/:id" element={<WalletOperations />} />
            <Route path="shifts" element={<Shifts />} />
            <Route path="fraud" element={<FraudAlerts />} />
            <Route path="reconciliation" element={<Reconciliation />} />
            <Route path="sms" element={<SmsParser />} />
            <Route path="settings" element={<Settings />} />
            <Route path="reports" element={<Reports />} />
            <Route path="owner" element={<OwnerDashboard />} />
            <Route path="wallets" element={<WalletManagement />} />
            <Route path="wallets/:id" element={<WalletManagement />} />
            <Route path="management/:page" element={<ManagementPage />} />
            <Route path="stores" element={<Stores />} />
            <Route path="customers" element={<CustomerManagement />} />
            <Route path="customers/:id" element={<CustomerManagement />} />
            <Route path="notifications" element={<NotificationCenter />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
