import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAlerts, resolveAlert } from '../api/fraud';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export default function FraudAlerts() {
  const { t } = useTranslation();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await getAlerts().catch(() => []);
      setAlerts(res || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleResolve = async (id: string) => {
    await resolveAlert(id);
    fetch();
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('fraud.title')}</h1>
      {alerts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-6 text-center text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          {t('fraud.noAlerts')}
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert: any) => (
            <div key={alert.id} className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center">
              <div>
                <div className="font-semibold text-gray-800">{alert.reason}</div>
                <div className="text-sm text-gray-500">{t('fraud.severity')}: {alert.severity} - {new Date(alert.createdAt).toLocaleString()}</div>
                {alert.transactionId && <div className="text-xs text-gray-400">{t('fraud.transaction')}: {alert.transactionId}</div>}
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full ${alert.resolved ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {alert.resolved ? t('fraud.resolved') : t('fraud.open')}
                </span>
                {!alert.resolved && (
                  <button onClick={() => handleResolve(alert.id)} className="text-emerald-600 hover:text-emerald-700">
                    <CheckCircle className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
