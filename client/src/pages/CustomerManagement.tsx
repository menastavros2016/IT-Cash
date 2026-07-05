import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { searchCustomers, getCustomer, createCustomer, updateCustomer, addCustomerPhone, removeCustomerPhone, getCustomerStatement, creditSend, creditPayment } from '../api/customers';
import { getAccounts } from '../api/ledger';
import { Search, Plus, X, Phone, ArrowRightLeft, AlertTriangle, Check, User, DollarSign } from 'lucide-react';

function fmt(n: number | null | undefined): string {
  if (n == null || isNaN(Number(n))) return '0.00';
  return Number(n).toLocaleString('ar-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function CustomerManagement() {
  useTranslation();
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [tab, setTab] = useState<'info' | 'phones' | 'credit' | 'statement'>('info');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // create modal
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // add phone
  const [addPhoneVal, setAddPhoneVal] = useState('');

  // credit send/payment
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');
  const [creditComm, setCreditComm] = useState('');
  const [creditWalletId, setCreditWalletId] = useState('');
  const [wallets, setWallets] = useState<any[]>([]);

  // statement
  const [statement, setStatement] = useState<any[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await searchCustomers(query || undefined);
      setCustomers(res || []);
    } catch { setCustomers([]); }
  }, [query]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    getAccounts().then((list) => { setWallets(list || []); if (list?.length > 0) setCreditWalletId(list[0].id); }).catch(() => {});
  }, []);

  const selectCustomer = async (c: any) => {
    try {
      const detail = await getCustomer(c.id);
      setSelected(detail);
      setTab('info');
      setError('');
      setSuccess('');
    } catch { setError('فشل تحميل بيانات العميل'); }
  };

  const handleCreate = async () => {
    if (!newName.trim()) { setError('يرجى إدخال اسم العميل'); return; }
    try {
      const c = await createCustomer({ name: newName.trim(), phone: newPhone.trim() || undefined });
      setCustomers([c, ...customers]);
      setSelected(c);
      setShowCreate(false);
      setNewName(''); setNewPhone('');
      setSuccess('تم إنشاء العميل');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل الإنشاء');
    }
  };

  const handleUpdate = async (field: string, value: any) => {
    if (!selected) return;
    try {
      const updated = await updateCustomer(selected.id, { [field]: value });
      setSelected(updated);
      setSuccess('تم التحديث');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل التحديث');
    }
  };

  const handleAddPhone = async () => {
    if (!selected || !addPhoneVal.trim()) return;
    const digits = addPhoneVal.replace(/[^0-9]/g, '');
    if (digits.length < 11 || !digits.startsWith('01')) { setError('رقم غير صحيح'); return; }
    try {
      await addCustomerPhone(selected.id, digits);
      const detail = await getCustomer(selected.id);
      setSelected(detail);
      setAddPhoneVal('');
      setSuccess('تم إضافة الرقم');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل إضافة الرقم');
    }
  };

  const handleRemovePhone = async (phoneId: string) => {
    if (!selected || selected.phones?.length <= 1) { setError('يجب أن يبقى رقم واحد على الأقل'); return; }
    try {
      await removeCustomerPhone(phoneId);
      const detail = await getCustomer(selected.id);
      setSelected(detail);
      setSuccess('تم حذف الرقم');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل حذف الرقم');
    }
  };

  const handleCreditSend = async () => {
    if (!creditWalletId) { setError('يرجى اختيار محفظة'); return; }
    if (!selected || !creditAmount || Number(creditAmount) <= 0) { setError('المبلغ غير صحيح'); return; }
    try {
      await creditSend(creditWalletId, selected.id, {
        amount: Number(creditAmount),
        description: creditDesc || undefined,
        commission: Number(creditComm) || 0,
      });
      const detail = await getCustomer(selected.id);
      setSelected(detail);
      setCreditAmount(''); setCreditDesc(''); setCreditComm('');
      setSuccess('تم تسجيل البيع أجل');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل البيع أجل');
    }
  };

  const handleCreditPayment = async () => {
    if (!creditWalletId) { setError('يرجى اختيار محفظة'); return; }
    if (!selected || !creditAmount || Number(creditAmount) <= 0) { setError('المبلغ غير صحيح'); return; }
    try {
      await creditPayment(creditWalletId, selected.id, {
        amount: Number(creditAmount),
        description: creditDesc || undefined,
        commission: Number(creditComm) || 0,
      });
      const detail = await getCustomer(selected.id);
      setSelected(detail);
      setCreditAmount(''); setCreditDesc(''); setCreditComm('');
      setSuccess('تم تسجيل السداد');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل السداد');
    }
  };

  const loadStatement = async () => {
    if (!selected) return;
    try {
      const st = await getCustomerStatement(selected.id);
      setStatement(st || []);
      setTab('statement');
    } catch { setError('فشل تحميل كشف الحساب'); }
  };

  const balance = Number(selected?.balance || 0);
  const creditLimit = Number(selected?.creditLimit || 0);
  const creditRemaining = creditLimit > 0 ? creditLimit - balance : null;

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><User className="h-6 w-6" /> إدارة العملاء</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-1"><Plus className="h-4 w-4" /> عميل جديد</button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4" />{error}</div>}
      {success && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl text-sm flex items-center gap-2"><Check className="h-4 w-4" />{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Customer List */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm p-4">
          <div className="relative mb-3">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم أو رقم..." className="input pl-10 py-2.5" />
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          </div>
          <div className="space-y-1 max-h-[70vh] overflow-y-auto">
            {customers.map((c) => (
              <button key={c.id} onClick={() => selectCustomer(c)} className={`w-full text-right px-3 py-2.5 rounded-xl text-sm transition-colors ${selected?.id === c.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'hover:bg-gray-50'}`}>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-gray-400 flex gap-2">
                  {c.phones?.slice(0, 2).map((p: any) => <span key={p.id} dir="ltr">{p.phone}</span>)}
                  {(c.phones?.length || 0) > 2 && <span>+{c.phones.length - 2}</span>}
                </div>
                <div className={`text-xs font-bold mt-1 ${Number(c.balance) > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                  {Number(c.balance) > 0 ? `مديون: ${fmt(c.balance)}` : 'رصيد صفر'}
                </div>
              </button>
            ))}
            {customers.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">لا يوجد عملاء</p>}
          </div>
        </div>

        {/* Detail */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-4">
          {!selected ? (
            <div className="text-center py-20 text-gray-400">
              <User className="h-16 w-16 mx-auto mb-3 opacity-30" />
              <p className="text-lg">اختر عميل من القائمة</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selected.name}</h2>
                  <div className="flex gap-2 mt-1">
                    {selected.phones?.map((p: any) => (
                      <span key={p.id} className="text-xs bg-gray-100 px-2 py-0.5 rounded-full font-mono" dir="ltr">{p.phone}{p.isPrimary ? ' ⭐' : ''}</span>
                    ))}
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-xl text-center ${balance > 0 ? 'bg-amber-50' : 'bg-gray-50'}`}>
                  <div className="text-xs text-gray-500">الرصيد</div>
                  <div className={`text-xl font-bold ${balance > 0 ? 'text-amber-700' : 'text-gray-700'}`}>{fmt(balance)} ج</div>
                  {creditLimit > 0 && (
                    <div className="text-xs text-gray-400">الحد: {fmt(creditLimit)} — المتبقي: {fmt(creditRemaining || 0)}</div>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
                <button onClick={() => setTab('info')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'info' ? 'bg-white shadow-sm' : ''}`}>البيانات</button>
                <button onClick={() => setTab('phones')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'phones' ? 'bg-white shadow-sm' : ''}`}>الأرقام</button>
                <button onClick={() => setTab('credit')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'credit' ? 'bg-white shadow-sm' : ''}`}>أجل / سداد</button>
                <button onClick={loadStatement} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'statement' ? 'bg-white shadow-sm' : ''}`}>كشف حساب</button>
              </div>

              {/* Tab Content */}
              {tab === 'info' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">الاسم</label>
                    <input value={selected.name} onChange={(e) => setSelected({ ...selected, name: e.target.value })} className="input py-2" />
                    <button onClick={() => handleUpdate('name', selected.name)} className="text-xs text-indigo-600 mt-1">حفظ</button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">حد الائتمان (0 = بدون حد)</label>
                    <input type="number" value={selected.creditLimit || 0} onChange={(e) => setSelected({ ...selected, creditLimit: e.target.value })} className="input py-2" step="0.01" />
                    <button onClick={() => handleUpdate('creditLimit', Number(selected.creditLimit))} className="text-xs text-indigo-600 mt-1">حفظ</button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">الحد اليومي</label>
                    <input type="number" value={selected.dailyLimit || 0} onChange={(e) => setSelected({ ...selected, dailyLimit: e.target.value })} className="input py-2" step="0.01" />
                    <button onClick={() => handleUpdate('dailyLimit', Number(selected.dailyLimit))} className="text-xs text-indigo-600 mt-1">حفظ</button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">الحد الشهري</label>
                    <input type="number" value={selected.monthlyLimit || 0} onChange={(e) => setSelected({ ...selected, monthlyLimit: e.target.value })} className="input py-2" step="0.01" />
                    <button onClick={() => handleUpdate('monthlyLimit', Number(selected.monthlyLimit))} className="text-xs text-indigo-600 mt-1">حفظ</button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">الحالة</label>
                    <button onClick={() => handleUpdate('isActive', !selected.isActive)} className={`px-3 py-1.5 rounded-lg text-sm ${selected.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                      {selected.isActive ? 'نشط' : 'موقوف'}
                    </button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 block mb-1">المستخدم اليومي</label>
                    <p className="text-lg font-bold">{fmt(selected.dailyUsed)} ج</p>
                  </div>
                </div>
              )}

              {tab === 'phones' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input value={addPhoneVal} onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, ''); if (d.length <= 11) setAddPhoneVal(d); }} placeholder="رقم جديد (01xxxxxxxxx)" className="input flex-1 py-2" maxLength={11} dir="ltr" />
                    <button onClick={handleAddPhone} className="btn-primary py-2 px-4"><Plus className="h-4 w-4" /></button>
                  </div>
                  <div className="space-y-2">
                    {selected.phones?.map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span dir="ltr" className="font-mono">{p.phone}</span>
                          {p.isPrimary && <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">أساسي</span>}
                        </div>
                        <button onClick={() => handleRemovePhone(p.id)} className="p-1.5 text-red-400 hover:text-red-600 rounded-lg hover:bg-red-50"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'credit' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Credit Send */}
                  <div className="bg-amber-50 rounded-xl p-4 space-y-3">
                    <h3 className="font-bold text-amber-800 flex items-center gap-2"><ArrowRightLeft className="h-5 w-5" /> بيع أجل</h3>
                    <p className="text-xs text-amber-600">العميل يستلم كاش ويسجل كمديونية — يُخصم من المحفظة</p>
                    <input type="number" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} placeholder="المبلغ" className="input py-2" step="0.01" />
                    <input value={creditDesc} onChange={(e) => setCreditDesc(e.target.value)} placeholder="البيان (اختياري)" className="input py-2" />
                    <input type="number" value={creditComm} onChange={(e) => setCreditComm(e.target.value)} placeholder="العمولة (اختياري)" className="input py-2" step="0.01" />
                    <button onClick={handleCreditSend} disabled={!creditAmount || Number(creditAmount) <= 0} className="w-full bg-amber-600 text-white py-2.5 rounded-lg font-bold hover:bg-amber-700 disabled:opacity-50">
                      تسجيل بيع أجل
                    </button>
                  </div>

                  {/* Credit Payment */}
                  <div className="bg-emerald-50 rounded-xl p-4 space-y-3">
                    <h3 className="font-bold text-emerald-800 flex items-center gap-2"><DollarSign className="h-5 w-5" /> سداد عميل</h3>
                    <p className="text-xs text-emerald-600">العميل يسدد جزء من المديونية</p>
                    <input type="number" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} placeholder="المبلغ" className="input py-2" step="0.01" />
                    <input value={creditDesc} onChange={(e) => setCreditDesc(e.target.value)} placeholder="البيان (اختياري)" className="input py-2" />
                    <input type="number" value={creditComm} onChange={(e) => setCreditComm(e.target.value)} placeholder="العمولة (اختياري)" className="input py-2" step="0.01" />
                    <button onClick={handleCreditPayment} disabled={!creditAmount || Number(creditAmount) <= 0} className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-bold hover:bg-emerald-700 disabled:opacity-50">
                      تسجيل سداد
                    </button>
                  </div>

                  {/* Summary */}
                  <div className="md:col-span-2 bg-white border rounded-xl p-3 flex flex-wrap gap-4 text-sm">
                    <select value={creditWalletId} onChange={(e) => setCreditWalletId(e.target.value)} className="border rounded-lg px-2 py-1 text-sm">
                      {wallets.filter((w: any) => !['CUSTOMER_TRANSACTIONS', 'BANK_ACCOUNT', 'EXPENSE', 'REVENUE', 'RECEIVABLE'].includes(w.type)).map((w: any) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                    <span>المديونية الحالية: <strong className="text-amber-700">{fmt(balance)} ج</strong></span>
                    {creditLimit > 0 && <span>الحد الائتماني: <strong>{fmt(creditLimit)} ج</strong></span>}
                    {creditLimit > 0 && <span>المتبقي: <strong className="text-emerald-700">{fmt(creditRemaining || 0)} ج</strong></span>}
                    {selected.dailyLimit > 0 && <span>المستخدم اليومي: <strong>{fmt(selected.dailyUsed)} / {fmt(selected.dailyLimit)} ج</strong></span>}
                  </div>
                </div>
              )}

              {tab === 'statement' && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {statement.length === 0 && <p className="text-center text-gray-400 py-8">لا توجد معاملات</p>}
                  {statement.map((tx: any) => {
                    const amt = tx.entries?.reduce((s: number, e: any) => s + Number(e.amount || 0), 0) || 0;
                    const isDebit = tx.reference?.startsWith('CREDIT-SEND') || tx.reference?.startsWith('SEND');
                    return (
                      <div key={tx.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5">
                        <div>
                          <div className="text-sm font-medium text-gray-700">{tx.description || tx.reference}</div>
                          <div className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleString('ar-EG')} · {tx.reference}</div>
                        </div>
                        <div className={`text-sm font-bold ${isDebit ? 'text-red-500' : 'text-emerald-600'}`}>
                          {isDebit ? '-' : '+'}{fmt(amt)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-800 mb-4">عميل جديد</h2>
            <div className="space-y-3">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="اسم العميل" className="input py-2.5" autoFocus />
              <input value={newPhone} onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, ''); if (d.length <= 11) setNewPhone(d); }} placeholder="رقم الهاتف (اختياري)" className="input py-2.5" maxLength={11} dir="ltr" />
              <div className="flex gap-2">
                <button onClick={handleCreate} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-700">إنشاء</button>
                <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
