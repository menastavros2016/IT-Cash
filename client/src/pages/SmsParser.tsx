import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSmsLogs } from '../api/sms';
import { MessageSquare } from 'lucide-react';

export default function SmsParser() {
  const { t } = useTranslation();
  const [parsed, setParsed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getSmsLogs()
      .then((res) => setParsed(res || []))
      .catch(() => setParsed([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('sms.title')}</h1>
      {parsed.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-6 text-center text-gray-500">
          <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          {t('sms.noMessages')}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm divide-y">
          {parsed.map((sms: any) => (
            <div key={sms.id} className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-semibold text-gray-800">{sms.provider}</span>
                  <span className="text-gray-400 mx-2">|</span>
                  <span className="text-sm text-gray-600">{sms.type}</span>
                </div>
                <span className="text-xs text-gray-500">{new Date(sms.createdAt).toLocaleString()}</span>
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {t('sms.amount')}: {sms.amount} {t('common.egp')} | {t('sms.balance')}: {sms.balance} {t('common.egp')}
              </div>
              <div className="text-xs text-gray-400 mt-1">{sms.rawText}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
