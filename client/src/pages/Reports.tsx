import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getBalancesReport, getStatement, getAccounts, getCommissionReport } from '../api/ledger';
import { Search } from 'lucide-react';

type Tab = 'balances' | 'statement' | 'commissions';

export default function Reports() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('balances');
  const [balances, setBalances] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [statement, setStatement] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Commission report
  const [commissionData, setCommissionData] = useState<any>(null);
  const [commFrom, setCommFrom] = useState('');
  const [commTo, setCommTo] = useState('');

  const fetchBalances = async () => {
    setLoading(true);
    try {
      const [bals, accts] = await Promise.all([getBalancesReport(), getAccounts()]);
      setBalances(Array.isArray(bals) ? bals : bals?.value || []);
      setAccounts(accts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBalances(); }, []);

  const fetchStatement = async () => {
    if (!selectedAccount) return;
    setLoading(true);
    try {
      const data = await getStatement(selectedAccount, fromDate || undefined, toDate || undefined);
      setStatement(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommissions = async () => {
    setLoading(true);
    try {
      const data = await getCommissionReport({
        from: commFrom || undefined,
        to: commTo || undefined,
      });
      setCommissionData(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading && tab === 'balances') return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('reports.title')}</h1>

      <div className="flex gap-2 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('balances')} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'balances' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
          {t('reports.balances')}
        </button>
        <button onClick={() => setTab('statement')} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'statement' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
          {t('reports.statement')}
        </button>
        <button onClick={() => { setTab('commissions'); if (!commissionData) fetchCommissions(); }} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'commissions' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
          العمولات
        </button>
      </div>

      {tab === 'commissions' ? (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap gap-3 mb-6 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">من تاريخ</label>
              <input type="date" value={commFrom} onChange={(e) => setCommFrom(e.target.value)} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">إلى تاريخ</label>
              <input type="date" value={commTo} onChange={(e) => setCommTo(e.target.value)} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button onClick={fetchCommissions} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium flex items-center gap-1.5">
              <Search className="h-4 w-4" /> بحث
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>
          ) : commissionData ? (
            <>
              <div className="flex gap-4 mb-4 text-sm">
                <span className="text-gray-500">إجمالي العمولات: <strong className="text-amber-700 text-lg">{commissionData.totalCommission.toLocaleString()} ج</strong></span>
                <span className="text-gray-500">عدد الحركات: <strong>{commissionData.entries?.length || 0}</strong></span>
              </div>
              {commissionData.entries?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">لا توجد عمولات في هذه الفترة</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-gray-500">
                        <th className="text-right py-2 px-2">التاريخ</th>
                        <th className="text-right py-2 px-2">المرجع</th>
                        <th className="text-right py-2 px-2">البيان</th>
                        <th className="text-right py-2 px-2">العميل</th>
                        <th className="text-right py-2 px-2">المحفظة</th>
                        <th className="text-right py-2 px-2">المبلغ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commissionData.entries.map((entry: any) => (
                        <tr key={entry.id} className="border-b hover:bg-gray-50">
                          <td className="py-2 px-2 text-gray-600">{new Date(entry.createdAt).toLocaleString('ar-EG')}</td>
                          <td className="py-2 px-2 font-medium">{entry.transaction?.reference}</td>
                          <td className="py-2 px-2 text-gray-600">{entry.transaction?.description}</td>
                          <td className="py-2 px-2 text-xs">{entry.customer ? `${entry.customer.name} (${entry.customer.phone})` : '-'}</td>
                          <td className="py-2 px-2 text-xs text-gray-500">{entry.accountName}</td>
                          <td className="py-2 px-2 font-bold text-amber-700">{entry.amount.toLocaleString()} ج</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">اختر الفترة واضغط بحث</div>
          )}
        </div>
      ) : tab === 'balances' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {balances.map((b: any) => (
            <div key={b.accountId} className="bg-white rounded-xl shadow-sm p-5">
              <div className="text-sm text-gray-500 mb-1">{t(`accounts.${b.accountType}`, { defaultValue: b.accountName })}</div>
              <div className="text-2xl font-bold text-gray-800 mb-3">
                {b.balance} {t('common.egp')}
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>{t('reports.totalDebits')}: {b.totalDebits}</span>
                <span>{t('reports.totalCredits')}: {b.totalCredits}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap gap-3 mb-6 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">{t('reports.selectWallet')}</label>
              <select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)} className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="">--</option>
                {accounts.filter((a: any) => a.type !== 'CUSTOMER_TRANSACTIONS').map((a: any) => (
                  <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">{t('reports.from')}</label>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">{t('reports.to')}</label>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <button onClick={fetchStatement} disabled={!selectedAccount} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium disabled:opacity-50">
              {t('reports.search')}
            </button>
          </div>

          {loading && <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>}

          {statement && !loading && (
            <>
              <div className="flex gap-6 mb-4 text-sm">
                <span className="text-gray-500">{t('reports.account')}: <strong>{t(`accounts.${statement.account.type}`, { defaultValue: statement.account.name })}</strong></span>
                <span className="text-gray-500">{t('reports.openingBalance')}: <strong>{statement.openingBalance} {t('common.egp')}</strong></span>
              </div>

              {statement.items.length === 0 ? (
                <div className="text-center py-8 text-gray-500">{t('reports.noData')}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-gray-500">
                        <th className="text-right py-2 px-2">{t('reports.date')}</th>
                        <th className="text-right py-2 px-2">{t('reports.reference')}</th>
                        <th className="text-right py-2 px-2">{t('reports.description')}</th>
                        <th className="text-right py-2 px-2">{t('reports.customer')}</th>
                        <th className="text-right py-2 px-2">{t('reports.debit')}</th>
                        <th className="text-right py-2 px-2">{t('reports.credit')}</th>
                        <th className="text-right py-2 px-2">{t('reports.balance')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b text-gray-400">
                        <td className="py-2 px-2" colSpan={4}>{t('reports.openingBalance')}</td>
                        <td className="py-2 px-2"></td>
                        <td className="py-2 px-2"></td>
                        <td className="py-2 px-2 font-medium text-gray-700">{statement.openingBalance}</td>
                      </tr>
                      {statement.items.map((item: any, i: number) => (
                        <tr key={i} className="border-b hover:bg-gray-50">
                          <td className="py-2 px-2 text-gray-600">{new Date(item.date).toLocaleDateString()}</td>
                          <td className="py-2 px-2 font-medium">{item.reference}</td>
                          <td className="py-2 px-2 text-gray-600">{item.description}</td>
                          <td className="py-2 px-2 text-xs text-gray-400">{item.customer ? `${item.customer.name} (${item.customer.phone})` : '-'}</td>
                          <td className={`py-2 px-2 font-medium ${item.debit > 0 ? 'text-red-600' : ''}`}>{item.debit > 0 ? `${item.debit}` : '-'}</td>
                          <td className={`py-2 px-2 font-medium ${item.credit > 0 ? 'text-emerald-600' : ''}`}>{item.credit > 0 ? `${item.credit}` : '-'}</td>
                          <td className="py-2 px-2 font-bold text-gray-800">{item.balance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}