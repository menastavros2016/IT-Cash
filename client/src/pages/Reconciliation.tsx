import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getReconciliations, createReconciliation } from '../api/reconciliation';
import { getAccounts } from '../api/ledger';
import { Scale, X } from 'lucide-react';

export default function Reconciliation() {
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accountId, setAccountId] = useState('');
  const [actualBalance, setActualBalance] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const [r, a] = await Promise.all([
        getReconciliations().catch(() => []),
        getAccounts(),
      ]);
      setItems(r || []);
      setAccounts(a);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    setError('');
    if (!accountId || !actualBalance) return setError(t('transactions.allFieldsRequired'));
    try {
      await createReconciliation({ accountId, actualBalance: Number(actualBalance) });
      setShowForm(false);
      setAccountId('');
      setActualBalance('');
      fetch();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('reconciliation.title')}</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">{t('reconciliation.new')}</button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">{t('reconciliation.new')}</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4">
              <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="">{t('reconciliation.selectAccount')}</option>
                {accounts.map((a: any) => <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>)}
              </select>
              <input type="number" placeholder={t('reconciliation.actualBalance')} value={actualBalance} onChange={(e) => setActualBalance(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <button onClick={handleCreate} className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">{t('reconciliation.create')}</button>
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-6 text-center text-gray-500">
          <Scale className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          {t('reconciliation.noItems')}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm divide-y">
          {items.map((item: any) => (
            <div key={item.id} className="p-4 flex justify-between items-center">
              <div>
                <div className="font-semibold text-gray-800">{item.account?.name || item.accountId}</div>
                <div className="text-sm text-gray-500">{new Date(item.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-right text-sm">
                <div>{t('reconciliation.expected')}: {item.expectedBalance} {t('common.egp')}</div>
                <div>{t('reconciliation.actual')}: {item.actualBalance} {t('common.egp')}</div>
                <div className={`font-semibold ${item.difference === 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {t('reconciliation.difference')}: {item.difference > 0 ? `+${item.difference}` : item.difference} {t('common.egp')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
