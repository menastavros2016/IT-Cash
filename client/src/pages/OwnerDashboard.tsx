import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Shield, Monitor, Settings, UserCog, Building2, Users, Wallet, CreditCard, AlertTriangle, Store } from 'lucide-react';

export default function OwnerDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const sections = [
    {
      title: t('owner.devicesAndSecurity'),
      items: [
        { icon: Monitor, label: t('owner.connectedDevices'), action: 'devices' },
        { icon: Shield, label: t('owner.otpSettings'), action: 'otp' },
        { icon: Settings, label: t('owner.logoutAll'), action: 'logout-all' },
      ],
    },
    {
      title: t('owner.management'),
      items: [
        { icon: Store, label: 'إدارة المحلات', action: '/stores' },
        { icon: Building2, label: t('owner.storeSettings'), action: '/settings' },
        { icon: Building2, label: t('owner.branches'), action: 'branches' },
        { icon: Users, label: t('owner.employees'), action: 'employees' },
        { icon: UserCog, label: t('owner.roles'), action: 'roles' },
        { icon: Wallet, label: t('owner.wallets'), action: '/wallets' },
        { icon: CreditCard, label: t('owner.paymentTypes'), action: 'payment-types' },
      ],
    },
  ];

  const handleAction = (action: string) => {
    if (action.startsWith('/')) navigate(action);
    else if (action === 'devices' || action === 'otp' || action === 'logout-all' || action === 'branches' || action === 'employees' || action === 'roles' || action === 'payment-types') {
      navigate(`/management/${action}`);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('owner.title')}</h1>
      <div className="space-y-6">
        {sections.map((section) => (
          <div key={section.title} className="bg-white rounded-xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-3 border-b">{section.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item.action)}
                  className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-colors text-right"
                >
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <item.icon className="h-5 w-5 text-emerald-700" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-white rounded-xl shadow-sm p-5 border-2 border-red-200">
          <h2 className="text-lg font-semibold text-red-700 mb-4 pb-3 border-b border-red-200 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" /> {t('owner.dangerZone')}
          </h2>
          <p className="text-sm text-gray-600 mb-4">{t('owner.dangerDescription')}</p>
          <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium">{t('owner.factoryReset')}</button>
        </div>
      </div>
    </div>
  );
}
