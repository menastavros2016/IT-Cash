import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAccounts, getTransactions } from '../api/ledger';
import { getCurrentShift } from '../api/shifts';
import { Wallet, ArrowLeftRight, Clock, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { t } = useTranslation();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [shift, setShift] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAccounts(), getTransactions(), getCurrentShift().catch(() => null)])
      .then(([a, tx, s]) => { setAccounts(a); setTransactions(tx); setShift(s); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  const stats = [
    { label: t('dashboard.statsAccounts'), value: accounts.length, icon: Wallet, color: 'bg-blue-500' },
    { label: t('dashboard.statsTransactions'), value: transactions.length, icon: ArrowLeftRight, color: 'bg-emerald-500' },
    { label: t('dashboard.statsShift'), value: shift ? `${t('dashboard.openShift')} (${new Date(shift.openedAt).toLocaleTimeString()})` : t('dashboard.noOpenShift'), icon: Clock, color: 'bg-amber-500' },
    { label: t('dashboard.statsFraud'), value: '0', icon: AlertCircle, color: 'bg-red-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('dashboard.title')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className={`${color} p-3 rounded-lg`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">{label}</div>
              <div className="text-xl font-bold text-gray-800">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{t('dashboard.accounts')}</h2>
          <div className="space-y-3">
            {accounts.map((acc: any) => (
              <div key={acc.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">{t(`accounts.${acc.type}`, { defaultValue: acc.name })}</span>
                <span className="text-sm text-gray-500">{acc.code}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{t('dashboard.recentTransactions')}</h2>
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-sm">{t('dashboard.noTransactions')}</p>
          ) : (
            <div className="space-y-2">
              {transactions.slice(0, 5).map((tx: any) => (
                <div key={tx.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-sm text-gray-700">{tx.reference}</div>
                    <div className="text-xs text-gray-500">{new Date(tx.createdAt).toLocaleString()}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${tx.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {tx.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
