import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { getTransactions, createTransaction, getAccounts, getBalance, simpleTransfer, receiveFromCustomer, sendToCustomer } from '../api/ledger';
import { searchCustomers } from '../api/customers';
import { Plus, X, ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

type Tab = 'customer' | 'transfer' | 'advanced';
type CustomerTxType = 'deposit' | 'withdraw';

export default function Transactions() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('customer');
  const [customerTxType, setCustomerTxType] = useState<CustomerTxType>('deposit');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [balances, setBalances] = useState<Record<string, any>>({});
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [walletId, setWalletId] = useState('');
  const [amount, setAmount] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [desc, setDesc] = useState('');
  const [customerSuggestions, setCustomerSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');

  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [entries, setEntries] = useState([
    { accountId: '', entryType: 'DEBIT' as const, amount: 0, description: '' },
    { accountId: '', entryType: 'CREDIT' as const, amount: 0, description: '' },
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [txs, accts] = await Promise.all([getTransactions(), getAccounts()]);
      setTransactions(txs);
      setAccounts(accts);
      const bals: Record<string, any> = {};
      for (const a of accts) {
        try { bals[a.id] = await getBalance(a.id); } catch {}
      }
      setBalances(bals);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const searchPhone = useCallback(async (phone: string) => {
    if (phone.length < 3) { setCustomerSuggestions([]); setShowSuggestions(false); return; }
    try {
      const results = await searchCustomers(phone);
      setCustomerSuggestions(results);
      setShowSuggestions(results.length > 0);
    } catch { setCustomerSuggestions([]); }
  }, []);

  const selectCustomer = (c: any) => {
    setCustomerPhone(c.phones?.[0]?.phone || c.phone || '');
    setCustomerName(c.name);
    setShowSuggestions(false);
  };

  const handleCustomerTx = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!walletId || !amount || Number(amount) <= 0 || !customerPhone.trim()) return setError(t('transactions.allFieldsRequired'));
    if (!customerPhone.startsWith('01') || customerPhone.length < 11) return setError('رقم الموبايل غير صحيح — لازم 11 رقم ويبدأ بـ 01');
    try {
      const data = { walletAccountId: walletId, amount: Number(amount), customerPhone: customerPhone.trim(), customerName: customerName.trim() || customerPhone.trim(), description: desc };
      if (customerTxType === 'deposit') await receiveFromCustomer(data);
      else await sendToCustomer(data);
      setShowForm(false);
      setWalletId('');
      setAmount('');
      setCustomerPhone('');
      setCustomerName('');
      setDesc('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || t('transactions.failed'));
    }
  };

  const handleSimpleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fromAccountId || !toAccountId || !amount || Number(amount) <= 0) return setError(t('transactions.allFieldsRequired'));
    if (fromAccountId === toAccountId) return setError(t('transactions.allFieldsRequired'));
    try {
      await simpleTransfer({ fromAccountId, toAccountId, amount: Number(amount), description: desc });
      setShowForm(false);
      setFromAccountId('');
      setToAccountId('');
      setAmount('');
      setDesc('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || t('transactions.failed'));
    }
  };

  const addEntry = () => setEntries([...entries, { accountId: '', entryType: 'DEBIT', amount: 0, description: '' }]);
  const removeEntry = (i: number) => entries.length > 1 && setEntries(entries.filter((_, idx) => idx !== i));
  const updateEntry = (i: number, field: string, value: any) => {
    const newEntries = [...entries];
    (newEntries[i] as any)[field] = value;
    setEntries(newEntries);
  };

  const handleAdvancedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!reference.trim()) return setError(t('transactions.allFieldsRequired'));
    if (entries.length < 2) return setError(t('transactions.allFieldsRequired'));
    if (entries.some((e) => !e.accountId || e.amount <= 0)) return setError(t('transactions.allFieldsRequired'));
    try {
      await createTransaction({ reference, description, entries: entries.map(e => ({ ...e, amount: Number(e.amount) })) });
      setShowForm(false);
      setReference('');
      setDescription('');
      setEntries([{ accountId: '', entryType: 'DEBIT', amount: 0, description: '' }]);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || t('transactions.failed'));
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('transactions.title')}</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> {t('transactions.newTransaction')}
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">{t('transactions.newTransaction')}</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>

            <div className="flex gap-2 mb-4 bg-gray-100 rounded-lg p-1">
              <button onClick={() => setTab('customer')} className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'customer' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
                {customerTxType === 'deposit' ? t('transactions.deposit') : t('transactions.withdraw')}
              </button>
              <button onClick={() => setTab('transfer')} className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'transfer' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
                <ArrowLeftRight className="h-4 w-4 inline-block ml-1" /> {t('transactions.simple')}
              </button>
              <button onClick={() => setTab('advanced')} className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'advanced' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'}`}>
                {t('transactions.advanced')}
              </button>
            </div>

            {tab === 'customer' ? (
              <form onSubmit={handleCustomerTx} className="space-y-4">
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setCustomerTxType('deposit'); setDesc(''); }} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${customerTxType === 'deposit' ? 'bg-emerald-500 text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}>
                    <ArrowDownToLine className="h-5 w-5 inline-block ml-1" /> {t('transactions.deposit')}
                  </button>
                  <button type="button" onClick={() => { setCustomerTxType('withdraw'); setDesc(''); }} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${customerTxType === 'withdraw' ? 'bg-orange-500 text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}>
                    <ArrowUpFromLine className="h-5 w-5 inline-block ml-1" /> {t('transactions.withdraw')}
                  </button>
                </div>

                <p className="text-xs text-gray-500 -mt-2">
                  {customerTxType === 'deposit' ? t('transactions.customerDepositDesc') : t('transactions.customerWithdrawDesc')}
                </p>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.wallet')}</label>
                  <select value={walletId} onChange={(e) => setWalletId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="">{t('transactions.account')}</option>
                    {accounts.filter((a: any) => a.type.startsWith('WALLET_') || a.type === 'CASH_DRAWER').map((a: any) => (
                      <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.customerPhone')}</label>
                  <input type="tel" placeholder={t('transactions.searchCustomer')} value={customerPhone} onChange={(e) => { const digits = e.target.value.replace(/[^0-9]/g, ''); if (digits.length > 11) return; setCustomerPhone(digits); searchPhone(digits); }} required className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${customerPhone && !customerPhone.startsWith('01') ? 'border-red-400' : ''}`} />
                  {showSuggestions && (
                    <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                      {customerSuggestions.map((c: any) => (
                        <button key={c.id} type="button" onClick={() => selectCustomer(c)} className="w-full text-right px-3 py-2 text-sm hover:bg-gray-50 border-b last:border-b-0">
                          <span className="font-medium">{c.name}</span>
                          <span className="text-gray-400 mr-2">{c.phones?.[0]?.phone || c.phone || ''}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.customerName')}</label>
                  <input placeholder="..." value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.amount')}</label>
                  <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required min="0.01" step="0.01" className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.description')}</label>
                  <input placeholder={t(customerTxType === 'deposit' ? 'transactions.customerDepositDesc' : 'transactions.customerWithdrawDesc')} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>

                <button type="submit" className={`w-full text-white py-2.5 rounded-lg font-bold ${customerTxType === 'deposit' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-orange-600 hover:bg-orange-700'}`}>
                  {customerTxType === 'deposit' ? t('transactions.deposit') : t('transactions.withdraw')}
                </button>
              </form>
            ) : tab === 'transfer' ? (
              <form onSubmit={handleSimpleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.from')}</label>
                  <select value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="">{t('transactions.account')}</option>
                    {accounts.map((a: any) => <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.to')}</label>
                  <select value={toAccountId} onChange={(e) => setToAccountId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="">{t('transactions.account')}</option>
                    {accounts.map((a: any) => <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.amount')}</label>
                  <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required min="0.01" step="0.01" className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">{t('transactions.description')}</label>
                  <input placeholder={t('transactions.simpleDesc')} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">{t('transactions.create')}</button>
              </form>
            ) : (
              <form onSubmit={handleAdvancedSubmit} className="space-y-4">
                <input placeholder={t('transactions.reference')} value={reference} onChange={(e) => setReference(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                <input placeholder={t('transactions.description')} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                <div className="text-xs text-gray-400 mb-1">{t('transactions.entriesHint')}</div>
                <div className="space-y-2">
                  {entries.map((entry, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <select value={entry.accountId} onChange={(e) => updateEntry(i, 'accountId', e.target.value)} required className="w-1/3 px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                        <option value="">{t('transactions.account')}</option>
                        {accounts.map((a: any) => <option key={a.id} value={a.id}>{t(`accounts.${a.type}`, { defaultValue: a.name })}</option>)}
                      </select>
                      <select value={entry.entryType} onChange={(e) => updateEntry(i, 'entryType', e.target.value)} className="w-1/6 px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                        <option value="DEBIT">DEBIT</option>
                        <option value="CREDIT">CREDIT</option>
                      </select>
                      <input type="number" placeholder={t('transactions.amount')} value={entry.amount || ''} onChange={(e) => updateEntry(i, 'amount', e.target.value)} required min="0.01" step="0.01" className="w-1/4 px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                      <input placeholder={t('transactions.note')} value={entry.description} onChange={(e) => updateEntry(i, 'description', e.target.value)} className="flex-1 px-2 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                      {entries.length > 1 && <button type="button" onClick={() => removeEntry(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X className="h-4 w-4" /></button>}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addEntry} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">{t('transactions.addEntry')}</button>
                <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">{t('transactions.create')}</button>
              </form>
            )}
          </div>
        </div>
      )}

      <h2 className="text-lg font-semibold text-gray-800 mb-3">{t('transactions.accountsTitle')}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        {accounts.filter((a: any) => a.type !== 'CUSTOMER_TRANSACTIONS').map((acc: any) => (
          <div key={acc.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="text-sm text-gray-500">{t(`accounts.${acc.type}`, { defaultValue: acc.name })}</div>
            <div className="text-lg font-bold text-gray-800">
              {balances[acc.id] ? `${balances[acc.id].balance} ${t('common.egp')}` : '-'}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              D: {balances[acc.id]?.totalDebits ?? 0} / C: {balances[acc.id]?.totalCredits ?? 0}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        {transactions.length === 0 ? (
          <div className="p-6 text-center text-gray-500">{t('transactions.noTransactions')}</div>
        ) : (
          <div className="divide-y">
            {transactions.map((tx: any) => (
              <div key={tx.id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-semibold text-gray-800">{tx.reference}</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-sm text-gray-600">{tx.description}</span>
                    {tx.customer && (
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full mr-2">
                        {tx.customer.name} ({tx.customer.phone})
                      </span>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${tx.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {tx.status}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mb-2">{new Date(tx.createdAt).toLocaleString()}</div>
                <div className="flex gap-4 text-sm flex-wrap">
                  {tx.entries?.map((e: any) => (
                    <span key={e.id} className={`font-medium ${e.entryType === 'DEBIT' ? 'text-blue-600' : 'text-orange-600'}`}>
                      {e.entryType} {e.amount} {t('common.egp')}
                      <span className="text-gray-500"> ({e.account?.name || e.description})</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}