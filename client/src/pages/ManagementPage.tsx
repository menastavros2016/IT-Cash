import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CreditCard, Monitor, Shield } from 'lucide-react';
import UsersPage from './UsersPage';
import RolesPage from './RolesPage';

export default function ManagementPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { page } = useParams();

  const onBack = () => navigate('/owner');

  if (page === 'employees') return <UsersPage onBack={onBack} />;
  if (page === 'roles') return <RolesPage onBack={onBack} />;

  const pageConfig: Record<string, { title: string; icon: any; description: string }> = {
    branches: { title: 'owner.branches', icon: Building2, description: 'إدارة الفروع والمتاجر المختلفة' },
    devices: { title: 'owner.connectedDevices', icon: Monitor, description: 'عرض وإدارة الأجهزة المتصلة' },
    otp: { title: 'owner.otpSettings', icon: Shield, description: 'إعدادات التحقق بخطوتين OTP' },
    'logout-all': { title: 'owner.logoutAll', icon: Shield, description: 'تسجيل خروج جميع الأجهزة' },
    'payment-types': { title: 'owner.paymentTypes', icon: CreditCard, description: 'إدارة أنواع الدفع المتاحة' },
  };

  const config = page ? pageConfig[page] : null;
  if (!config) return <div className="text-center py-12 text-gray-500">{t('common.error')}</div>;

  const Icon = config.icon;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft className="h-5 w-5 text-gray-600" /></button>
        <h1 className="text-2xl font-bold text-gray-800">{t(config.title)}</h1>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="p-4 bg-emerald-100 rounded-full w-fit mx-auto mb-4">
          <Icon className="h-8 w-8 text-emerald-700" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">{t(config.title)}</h2>
        <p className="text-gray-500 text-sm mb-6">{config.description}</p>
        <p className="text-gray-400 text-xs">{t('common.comingSoon')}</p>
      </div>
    </div>
  );
}