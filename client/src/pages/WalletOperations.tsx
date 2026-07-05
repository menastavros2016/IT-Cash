import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAccount, getAccountSettings, getTodayMovements } from '../api/accounts';
import { sendToCustomer, receiveFromCustomer, getTransactions, getBalance, getAccounts, simpleTransfer, deleteTransaction, reverseTransaction } from '../api/ledger';
import { creditSend, creditPayment, searchCustomers, getCustomer, addCustomerPhone } from '../api/customers';
import { getSettings } from '../api/settings';
import { getCurrentShift } from '../api/shifts';
import { ArrowLeft, ArrowUp, ArrowDown, Search, Check, AlertTriangle, Printer, Edit2, X, ArrowRightLeft, Trash2, Smartphone } from 'lucide-react';

const NETWORK_PREFIXES: Record<string, string> = {
  '010': 'فودافون',
  '011': 'اتصالات',
  '012': 'اورانج',
  '015': 'WE',
};

const WALLET_NETWORK: Record<string, string> = {
  WALLET_VODAFONE_CASH: '010',
  WALLET_ETISALAT_CASH: '011',
  WALLET_ORANGE_CASH: '012',
  WALLET_WE_PAY: '015',
};

function detectNetwork(phone: string): string | null {
  const cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.length < 3) return null;
  const prefix = cleaned.slice(0, 3);
  return NETWORK_PREFIXES[prefix] || null;
}

function detectPrefix(phone: string): string | null {
  const cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.length < 3) return null;
  return cleaned.slice(0, 3);
}

function fmt(n: number): string {
  if (isNaN(n)) return '0';
  const locale = localStorage.getItem('i18nextLng') || 'ar';
  return n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcCommission(amount: number, tiers: any[]): number {
  if (!tiers || tiers.length === 0) return 0;
  for (const t of tiers) {
    const from = Number(t.from) || 0;
    const to = t.to ? Number(t.to) : Infinity;
    if (amount >= from && amount <= to) {
      const val = Number(t.value) || 0;
      if (t.type === 'fixed') return val;
      if (t.type === 'per_thousand') return Math.floor(amount / 1000) * val;
      if (t.type === 'percentage') {
        const raw = Math.round((amount * val) / 100 * 100) / 100;
        const min = Number(t.minFee) || 0;
        const max = Number(t.maxFee) || Infinity;
        if (min > 0 && raw < min) return min;
        if (max > 0 && raw > max) return max;
        return raw;
      }
    }
  }
  return 0;
}

function calcNetworkFee(amount: number, fee: any): number {
  if (!fee) return 0;
  if (Array.isArray(fee)) {
    for (const t of fee) {
      const from = Number(t.from) || 0;
      const to = t.to ? Number(t.to) : Infinity;
      if (amount >= from && amount <= to) {
        const val = Number(t.value) || 0;
        if (t.type === 'fixed') return val;
        if (t.type === 'per_thousand') return Math.floor(amount / 1000) * val;
        if (t.type === 'percentage') {
          const raw = Math.round((amount * val) / 100 * 100) / 100;
          const min = Number(t.minFee) || 0;
          const max = Number(t.maxFee) || Infinity;
          if (min > 0 && raw < min) return min;
          if (max > 0 && raw > max) return max;
          return raw;
        }
      }
    }
    return 0;
  }
  if (fee.type === 'fixed') return Number(fee.value) || 0;
  if (fee.type === 'per_1000') return Math.floor(amount / 1000) * (Number(fee.value) || 0);
  return 0;
}

function ReceiptModal({ tx, account, receiptSettings, onClose }: { tx: any; account: any; receiptSettings: any; onClose: () => void }) {
  const entry = tx.entries?.[0];
  const amt = entry?.amount?.toNumber ? entry.amount.toNumber() : entry?.amount || 0;
  const rs = receiptSettings || {};

  const handlePrint = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) return;
    const html = `
      <html dir="rtl"><head><meta charset="utf-8"><title>إيصال</title>
      <style>
        body { font-family: 'Courier New', monospace; margin: 0; padding: 20px; text-align: center; width: ${rs.printWidth === '58mm' ? '58mm' : rs.printWidth === 'A4' ? '210mm' : '80mm'}; }
        h2 { margin: 0 0 5px; font-size: 18px; }
        hr { border: none; border-top: 1px dashed #000; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 4px 0; }
        .label { text-align: right; }
        .value { text-align: left; font-weight: bold; }
        .total { font-size: 20px; font-weight: bold; }
        .footer { margin-top: 20px; font-size: 12px; }
      </style></head>
      <body>
        <h2>${account?.name || 'إيصال'}</h2>
        ${rs.showDateTime !== false ? `<p style="font-size:12px;margin:0">${new Date(tx.createdAt).toLocaleString('ar-EG')}</p>` : ''}
        ${rs.showReference !== false ? `<p style="font-size:12px;margin:0">مرجع: ${tx.reference}</p>` : ''}
        <hr/>
        <table>
          <tr><td class="label">المبلغ</td><td class="value">${fmt(amt)} ج</td></tr>
          ${tx.description && rs.showDescription !== false ? `<tr><td class="label">البيان</td><td class="value">${tx.description}</td></tr>` : ''}
          ${tx.customerPhone && rs.showCustomerPhone !== false ? `<tr><td class="label">العميل</td><td class="value">${tx.customerPhone}</td></tr>` : ''}
          ${tx.customerName && rs.showCustomerName !== false ? `<tr><td class="label">اسم العميل</td><td class="value">${tx.customerName}</td></tr>` : ''}
        </table>
        <hr/>
        <p class="total">${fmt(amt)} ج</p>
        ${rs.showFooter !== false ? `<p class="footer">${rs.footerText || 'شكراً لتعاملكم'}</p>` : ''}
        <script>window.print();window.close();</script>
      </body></html>
    `;
    printWin.document.write(html);
    printWin.document.close();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
          <Check className="h-7 w-7 text-emerald-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-1">تمت العملية بنجاح</h3>
        <p className="text-xs text-gray-500 mb-4 font-mono">مرجع: {tx.reference}</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">المبلغ</span><span className="font-bold">{fmt(amt)} ج</span></div>
          {tx.description && rs.showDescription !== false && <div className="flex justify-between"><span className="text-gray-500">البيان</span><span>{tx.description}</span></div>}
          {tx.customerPhone && rs.showCustomerPhone !== false && <div className="flex justify-between"><span className="text-gray-500">العميل</span><span>{tx.customerPhone}</span></div>}
          {tx.customerName && rs.showCustomerName !== false && <div className="flex justify-between"><span className="text-gray-500">اسم العميل</span><span>{tx.customerName}</span></div>}
          <div className="flex justify-between"><span className="text-gray-500">التاريخ</span><span>{new Date(tx.createdAt).toLocaleString('ar-EG')}</span></div>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-emerald-700 flex items-center justify-center gap-2">
            <Printer className="h-4 w-4" /> طباعة
          </button>
          <button onClick={onClose} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-200">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WalletOperations() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState<any>(null);
  const [balance, setBalance] = useState<number>(0);
  const [today, setToday] = useState<any>({});
  const [settings, setSettings] = useState<any>({});
  const [receiptSettings, setReceiptSettings] = useState<any>({});
  const [drawerBalance, setDrawerBalance] = useState<number | null>(null);
  const [mode, setMode] = useState<'send' | 'receive' | 'transfer'>('send');
  const [transactions, setTransactions] = useState<any[]>([]);

  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [amount, setAmount] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [calcResult, setCalcResult] = useState<any>(null);

  const [manualCommission, setManualCommission] = useState('');
  const [editingCommission, setEditingCommission] = useState(false);

  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTx, setLastTx] = useState<any>(null);

  const [accountsList, setAccountsList] = useState<any[]>([]);
  const [transferToId, setTransferToId] = useState('');

  const [drawerSource, setDrawerSource] = useState('');
  const [creditMode, setCreditMode] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedCustomerData, setSelectedCustomerData] = useState<any>(null);
  const [nameResults, setNameResults] = useState<any[]>([]);
  const [showNameSearch, setShowNameSearch] = useState(false);

  const customerNetwork = useMemo(() => {
    if (!customerPhone || customerPhone.length < 3) return null;
    return detectNetwork(customerPhone);
  }, [customerPhone]);

  const customerPrefix = useMemo(() => {
    if (!customerPhone || customerPhone.length < 3) return null;
    return detectPrefix(customerPhone);
  }, [customerPhone]);

  const isSameNetwork = useMemo(() => {
    if (!account || !customerPrefix) return undefined;
    const walletPrefix = WALLET_NETWORK[account.type];
    if (!walletPrefix) return undefined;
    return customerPrefix === walletPrefix;
  }, [account, customerPrefix]);

  useEffect(() => {
    getAccounts().then(setAccountsList);
  }, []);

  const fetchData = useCallback(async () => {
    if (!id) return;
    const [acc, bal, mov, sett, txs, tenantSett, shift] = await Promise.all([
      getAccount(id).catch(() => null),
      getBalance(id).catch(() => null),
      getTodayMovements(id).catch(() => null),
      getAccountSettings(id).catch(() => null),
      getTransactions().catch(() => []),
      getSettings().catch(() => null),
      getCurrentShift().catch(() => null),
    ]);
    setAccount(acc);
    if (bal) setBalance(bal.balance?.toNumber ? bal.balance.toNumber() : bal.balance || 0);
    if (mov) setToday(mov);
    if (sett) setSettings(sett);
    if (tenantSett) setReceiptSettings(tenantSett);
    if (shift?.currentBalance != null) setDrawerBalance(shift.currentBalance);
    setTransactions((txs || []).filter((tx: any) => tx.entries?.some((e: any) => e.accountId === id)).slice(0, 10));
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (id) setDrawerSource('');
  }, [id]);

  useEffect(() => {
    if (!customerPhone || customerPhone.length < 3) { setSearchResults([]); setShowSearch(false); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await searchCustomers(customerPhone);
        setSearchResults(res || []);
        setShowSearch((res?.length || 0) > 0);
      } catch { setSearchResults([]); }
    }, 400);
    return () => clearTimeout(timer);
  }, [customerPhone]);

  useEffect(() => {
    if (!customerName || customerName.length < 2 || selectedCustomerId) { setNameResults([]); setShowNameSearch(false); return; }
    const hasPhoneMatch = searchResults.length > 0 || (customerPhone.length >= 3 && showSearch);
    if (hasPhoneMatch) { setNameResults([]); setShowNameSearch(false); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await searchCustomers(customerName);
        const filtered = (res || []).filter((c: any) => c.phones?.every((p: any) => p.phone !== customerPhone));
        setNameResults(filtered);
        setShowNameSearch(filtered.length > 0);
      } catch { setNameResults([]); }
    }, 500);
    return () => clearTimeout(timer);
  }, [customerName, customerPhone, selectedCustomerId, searchResults, showSearch]);

  const selectCustomer = async (c: any) => {
    setCustomerPhone(c.phones?.[0]?.phone || '');
    setCustomerName(c.name);
    setSelectedCustomerId(c.id);
    setShowSearch(false);
    try {
      const data = await getCustomer(c.id);
      setSelectedCustomerData(data);
    } catch { setSelectedCustomerData(null); }
  };

  useEffect(() => { setManualCommission(''); setEditingCommission(false); }, [mode, amount]);

  useEffect(() => {
    const amt = Number(amount) || 0;
    if (amt <= 0 || mode === 'transfer') { setCalcResult(null); return; }
    const autoCommission = mode === 'send'
      ? calcCommission(amt, settings.commission_withdrawal)
      : calcCommission(amt, settings.commission_deposit);
    const netFeeTiers = mode === 'send' && isSameNetwork === true
      ? settings.commission_network_same
      : mode === 'send' && isSameNetwork === false
        ? settings.commission_network_cross
        : null;
    const netFee = calcNetworkFee(amt, netFeeTiers?.length ? netFeeTiers : settings.networkFee);
    const overrideVal = manualCommission ? Number(manualCommission) : null;
    const commission = overrideVal !== null && !isNaN(overrideVal) ? overrideVal : autoCommission;
    const total = mode === 'send'
      ? amt + commission + netFee
      : amt - commission - netFee;
    setCalcResult({ amount: amt, commission, netFee, total, isOverridden: overrideVal !== null });
  }, [amount, mode, settings, manualCommission, isSameNetwork]);

  const handleSubmit = async () => {
    if (!id) return;
    setError('');

    if (mode === 'transfer') {
      if (!transferToId || !amount) { setError('يرجى اختيار المحفظة الوجهة وإدخال المبلغ'); return; }
      if (Number(amount) > balance && balance > 0) { setError('الرصيد غير كافي لإتمام التحويل'); return; }
      setSubmitting(true);
      try {
        const tx = await simpleTransfer({ fromAccountId: id, toAccountId: transferToId, amount: Number(amount), description: `تحويل إلى ${accountsList.find(a => a.id === transferToId)?.name}` });
        setAmount(''); setTransferToId('');
        setLastTx(tx); setShowReceipt(true);
        fetchData();
      } catch (err: any) {
        setError(err.response?.data?.message || 'حدث خطأ');
      } finally { setSubmitting(false); }
      return;
    }

    if (!customerPhone) { setError('يرجى إدخال رقم العميل'); return; }
    if (!customerPhone.startsWith('01') || customerPhone.length < 11) { setError('رقم الموبايل غير صحيح — لازم 11 رقم ويبدأ بـ 01'); return; }
    if (!amount || Number(amount) <= 0) { setError('يرجى إدخال المبلغ'); return; }

    if (mode === 'send' && !creditMode && Number(amount) > balance && balance >= 0) {
      setError('الرصيد غير كافي في المحفظة');
      return;
    }

    setSubmitting(true);
    try {
      const commissionAmount = calcResult?.isOverridden ? Number(manualCommission || calcResult.commission) : (calcResult?.commission || 0);
      let tx;
      if (mode === 'send') {
        if (creditMode) {
          if (!selectedCustomerId) { setError('يرجى اختيار عميل من نتائج البحث'); setSubmitting(false); return; }
          tx = await creditSend(id, selectedCustomerId, {
            amount: Number(amount),
            description: `آجل للعميل ${account?.name}`,
            commission: commissionAmount,
          });
        } else {
          tx = await sendToCustomer({
            walletAccountId: id, amount: Number(amount),
            customerPhone, customerName: customerName || customerPhone,
            description: `تحويل للعميل ${account?.name}`,
            commission: commissionAmount,
            drawerSource: drawerSource || undefined,
          });
        }
      } else {
        if (creditMode) {
          if (!selectedCustomerId) { setError('يرجى اختيار عميل من نتائج البحث'); setSubmitting(false); return; }
          tx = await creditPayment(id, selectedCustomerId, {
            amount: Number(amount),
            description: `سداد مديونية ${account?.name}`,
            commission: commissionAmount,
          });
        } else {
          tx = await receiveFromCustomer({
            walletAccountId: id, amount: Number(amount),
            customerPhone, customerName: customerName || customerPhone,
            description: `استقبال من عميل ${account?.name}`,
            commission: commissionAmount,
            drawerSource: drawerSource || undefined,
          });
        }
      }
      setAmount(''); setCustomerName(''); setCustomerPhone(''); setManualCommission(''); setEditingCommission(false);
      setDrawerSource(''); setCreditMode(false); setSelectedCustomerId(null); setSelectedCustomerData(null);
      setNameResults([]); setShowNameSearch(false);
      setLastTx(tx); setShowReceipt(true);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTx = async (txId: string) => {
    if (!confirm('سيتم حذف المعاملة نهائياً. هل أنت متأكد؟')) return;
    try {
      await deleteTransaction(txId);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل الحذف');
    }
  };

  const handleReverseTx = async (txId: string) => {
    if (!confirm('سيتم إنشاء معاملة عكسية (عكس القيود). هل أنت متأكد؟')) return;
    try {
      await reverseTransaction(txId, `عكس معاملة`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل العكس');
    }
  };

  const resetMode = (m: typeof mode) => {
    setMode(m);
    setError('');
    setAmount('');
    setManualCommission('');
    setEditingCommission(false);
    setCustomerPhone('');
    setCustomerName('');
    setTransferToId('');
    setDrawerSource('');
    setCreditMode(false);
    setSelectedCustomerId(null);
    setSelectedCustomerData(null);
    setNameResults([]);
    setShowNameSearch(false);
  };

  if (!account) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" /></div>;

  const destAccount = accountsList.find(a => a.id === transferToId);

  return (
    <div>
      {showReceipt && lastTx && <ReceiptModal tx={lastTx} account={account} receiptSettings={receiptSettings} onClose={() => setShowReceipt(false)} />}

      <div className="bg-white rounded-2xl shadow-sm p-5 mb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/transfer-center')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft className="h-5 w-5 text-gray-600" /></button>
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center text-lg font-bold">
              {account.imageUrl ? <img src={account.imageUrl} alt={account.name} className="w-full h-full object-cover" /> : <span className="text-emerald-700">{account.name?.charAt(0) || '?'}</span>}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">{account.name}</h1>
              {account.walletId && <p className="text-xs text-gray-400 font-mono">{account.walletId}</p>}
            </div>
          </div>
          <div className="text-left">
            <p className="text-xs text-gray-500">الرصيد الحالي</p>
            <p className={`text-2xl font-bold ${balance >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{fmt(balance)} <span className="text-sm font-normal text-gray-400">ج</span></p>
            <div className="flex gap-3 mt-1 text-xs text-gray-400">
              <span className="flex items-center gap-1 text-emerald-600"><ArrowUp className="h-3 w-3" /> {fmt(today.todayDebits || 0)}</span>
              <span className="flex items-center gap-1 text-red-500"><ArrowDown className="h-3 w-3" /> {fmt(today.todayCredits || 0)}</span>
            </div>
            {drawerBalance != null && (
              <p className={`text-xs mt-1 ${drawerBalance >= 0 ? 'text-gray-500' : 'text-red-500'}`}>
                🪙 الدرج: <strong>{fmt(drawerBalance)} ج</strong>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-5">
        <button onClick={() => resetMode('send')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mode === 'send' ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>
          <ArrowUp className="h-4 w-4 inline ml-1" /> تحويل للعميل
        </button>
        <button onClick={() => resetMode('receive')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mode === 'receive' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>
          <ArrowDown className="h-4 w-4 inline ml-1" /> استقبال من عميل
        </button>
        <button onClick={() => resetMode('transfer')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mode === 'transfer' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>
          <ArrowRightLeft className="h-4 w-4 inline ml-1" /> تحويل داخلي
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {mode === 'send' ? 'تحويل للعميل' : mode === 'receive' ? 'استقبال من عميل' : 'تحويل داخلي'}
            </h2>

            {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4" />{error}</div>}

            {mode === 'send' && balance <= 0 && !creditMode && (
              <div className="bg-yellow-50 text-yellow-700 p-3 rounded-xl mb-4 text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> رصيد المحفظة صفر — لا يمكن التحويل</div>
            )}

            <div className="space-y-4">
              {mode === 'send' && (
                <label className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 cursor-pointer select-none">
                  <input type="checkbox" checked={creditMode} onChange={(e) => { setCreditMode(e.target.checked); if (!e.target.checked) { setSelectedCustomerId(null); setSelectedCustomerData(null); } }} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <span className="text-sm font-medium text-indigo-700">آجل (على الحساب)</span>
                    <p className="text-xs text-indigo-500">يتم خصم الرصيد من المحفظة كالمعتاد — والتسجيل كدين على العميل بدل الدرج</p>
                  </div>
                </label>
              )}
              {mode === 'receive' && (
                <label className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 cursor-pointer select-none">
                  <input type="checkbox" checked={creditMode} onChange={(e) => { setCreditMode(e.target.checked); if (!e.target.checked) { setSelectedCustomerId(null); setSelectedCustomerData(null); } }} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <span className="text-sm font-medium text-indigo-700">تسديد مديونية</span>
                    <p className="text-xs text-indigo-500">يتم إضافة الرصيد للمحفظة كالمعتاد — وتقليل رصيد مديونية العميل بدل الدرج</p>
                  </div>
                </label>
              )}

              {mode !== 'transfer' && <>
                <div className="relative">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">رقم العميل</label>
                  <div className="relative">
                    <input
                      value={customerPhone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^0-9]/g, '');
                        if (digits.length > 11) return;
                        setCustomerPhone(digits);
                      }}
                      placeholder="أدخل رقم الهاتف (01xxxxxxxxx)"
                      maxLength={11}
                      className={`input pl-10 pr-4 py-3 text-lg ${customerPhone && !customerPhone.startsWith('01') ? 'border-red-400' : ''}`}
                      dir="ltr"
                    />
                    <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                  </div>
                  {customerPhone.length >= 3 && !customerPhone.startsWith('01') && (
                    <p className="text-xs text-red-500 mt-1">رقم الموبايل لازم يبدأ بـ 01</p>
                  )}
                  {showSearch && searchResults.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-xl shadow-lg border max-h-48 overflow-y-auto">
                      {searchResults.map((c: any) => (
                        <button key={c.id} onClick={() => selectCustomer(c)} className="w-full text-right px-4 py-2.5 hover:bg-gray-50 text-sm border-b last:border-0">
                          <div className="font-medium text-gray-800">{c.name}</div>
                          <div className="text-xs text-gray-400" dir="ltr">{c.phones?.[0]?.phone || ''}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">اسم العميل</label>
                  <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="اختياري" className="input py-3" />
                  {showNameSearch && nameResults.length > 0 && (
                    <div className="mt-1 bg-indigo-50 rounded-xl p-2">
                      <p className="text-xs text-indigo-600 font-semibold px-2 mb-1">ربط بعميل موجود؟</p>
                      {nameResults.map((c: any) => (
                        <button key={c.id} onClick={async () => {
                          try {
                            await addCustomerPhone(c.id, customerPhone);
                            setCustomerName(c.name);
                            setSelectedCustomerId(c.id);
                            const data = await getCustomer(c.id);
                            setSelectedCustomerData(data);
                            setShowNameSearch(false);
                          } catch { setError('فشل ربط الرقم بالعميل'); }
                        }} className="w-full text-right px-3 py-2 rounded-lg hover:bg-white text-sm transition-colors">
                          <div className="font-medium text-gray-800">{c.name}</div>
                          <div className="text-xs text-gray-500">{c.phones?.map((p: any) => p.phone).join(' · ')}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>}

              {mode === 'transfer' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">تحويل إلى</label>
                  <select value={transferToId} onChange={(e) => setTransferToId(e.target.value)} className="input py-3">
                    <option value="">اختر المحفظة الوجهة</option>
                    {accountsList.filter(a => a.id !== id && !['CUSTOMER_TRANSACTIONS', 'BANK_ACCOUNT', 'EXPENSE', 'REVENUE'].includes(a.type)).map((a) => (
                      <option key={a.id} value={a.id}>[{a.code}] {a.name}</option>
                    ))}
                  </select>
                  {destAccount && (
                    <p className="text-xs text-gray-400 mt-1.5">الرصيد الحالي للمحفظة الوجهة: {destAccount.balance != null ? fmt(destAccount.balance) : '-'} ج</p>
                  )}
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {mode === 'send' ? 'المبلغ المرسل' : mode === 'receive' ? 'المبلغ المستلم' : 'المبلغ'}
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="input py-3 text-2xl font-bold text-center"
                  step="0.01"
                />
                {mode === 'send' && !creditMode && drawerBalance != null && Number(amount) > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    العميل سيدفع: <strong>{fmt(Number(amount) + (calcResult?.commission || 0) + (calcResult?.netFee || 0))} ج</strong>
                    {' '}(بعد إضافة العمولة) ← الدرج
                  </p>
                )}
                {mode === 'send' && creditMode && Number(amount) > 0 && (
                  <p className="text-xs text-indigo-400 mt-1">
                    سيتم إضافة <strong>{fmt(Number(amount))} ج</strong> كدين على العميل — لا يوجد تدفق نقدي
                  </p>
                )}
              {mode === 'receive' && !creditMode && drawerBalance != null && Number(amount) > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    العميل سيستلم: <strong>{fmt(Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0))} ج</strong>
                    {' '}(بعد خصم العمولة) ← من الدرج
                  </p>
                )}
                {mode === 'receive' && creditMode && Number(amount) > 0 && (
                  <p className="text-xs text-indigo-400 mt-1">
                    سيتم تسجيل <strong>{fmt(Number(amount))} ج</strong> كتسديد مديونية العميل — وتزيد رصيد المحفظة
                  </p>
                )}
              </div>

                  {creditMode && (
                    <div className="bg-indigo-50 rounded-xl p-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">العميل</span>
                        <span className="font-medium">{selectedCustomerData?.name || customerName || customerPhone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الدين الحالي</span>
                        <span className={`font-bold ${(selectedCustomerData?.balance || 0) > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{fmt(selectedCustomerData?.balance || 0)} ج</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الحد الائتماني</span>
                        <span className="font-medium">{fmt(selectedCustomerData?.creditLimit || 0)} ج</span>
                      </div>
                      {selectedCustomerData?.creditLimit > 0 && (
                        <div>
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>نسبة الاستخدام</span>
                            <span>{fmt(((selectedCustomerData?.balance || 0) / selectedCustomerData.creditLimit) * 100)}%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${(selectedCustomerData?.balance || 0) / selectedCustomerData.creditLimit >= 0.8 ? 'bg-red-500' : (selectedCustomerData?.balance || 0) / selectedCustomerData.creditLimit >= 0.5 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(((selectedCustomerData?.balance || 0) / selectedCustomerData.creditLimit) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {calcResult && mode !== 'transfer' && (
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">المبلغ</span>
                    <span className="font-medium">{fmt(calcResult.amount)} ج</span>
                  </div>
                  {calcResult.commission > 0 && (
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-gray-500">العمولة</span>
                      <span className="flex items-center gap-2">
                        <span className="font-medium text-amber-600">
                          +{editingCommission ? (
                            <input
                              type="number"
                              value={manualCommission}
                              onChange={(e) => setManualCommission(e.target.value)}
                              className="w-20 text-center py-0.5 rounded border border-gray-300 text-sm"
                              autoFocus
                              step="0.01"
                              onBlur={() => { if (!manualCommission) { setManualCommission(''); setEditingCommission(false); } }}
                            />
                          ) : (
                            <> {fmt(calcResult.commission)} ج</>
                          )}
                        </span>
                        <button onClick={() => { setEditingCommission(!editingCommission); if (!editingCommission) setManualCommission(calcResult.commission.toString()); }} className="p-1 text-gray-400 hover:text-gray-600">
                          {editingCommission ? <X className="h-3.5 w-3.5" /> : <Edit2 className="h-3.5 w-3.5" />}
                        </button>
                      </span>
                    </div>
                  )}
                  {calcResult.netFee > 0 && mode === 'send' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">رسوم تحويل {mode === 'send' && isSameNetwork === true ? '(نفس الشبكة)' : isSameNetwork === false ? '(شبكات مختلفة)' : ''}</span>
                      <span className="font-medium text-orange-600">+ {fmt(calcResult.netFee)} ج</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between text-sm font-bold">
                    <span className="text-gray-700">
                      {mode === 'send'
                        ? (creditMode ? 'الإجمالي المضاف كدين' : 'صافي المستلم من العميل (كاش ← الدرج)')
                        : (creditMode ? 'إجمالي تسديد المديونية' : 'صافي المدفوع للعميل (كاش ← من الدرج)')}
                    </span>
                    <span className={`text-lg ${mode === 'send' ? 'text-emerald-700' : 'text-red-700'}`}>{fmt(calcResult.total)} ج</span>
                  </div>
                  {mode === 'send' && customerNetwork && account && (
                    <div className={`mt-2 flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg ${isSameNetwork ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>{customerNetwork}</span>
                      <span className="text-gray-300">|</span>
                      <span>{isSameNetwork ? 'نفس شبكة المحفظة' : 'شبكة مختلفة'}</span>
                      {!isSameNetwork && settings.commission_network_cross?.length > 0 && (
                        <span className="text-amber-600 font-medium">— رسوم تحويل بين شبكات</span>
                      )}
                      {isSameNetwork && settings.commission_network_same?.length > 0 && (
                        <span className="text-emerald-600 font-medium">— رسوم نفس الشبكة</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {mode === 'transfer' && transferToId && Number(amount) > 0 && (
                <div className="bg-blue-50 rounded-xl p-4 space-y-1.5">
                  <div className="flex justify-between text-sm"><span className="text-gray-500">محول من</span><span className="font-medium">{account.name}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-500">محول إلى</span><span className="font-medium">{destAccount?.name || '-'}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-500">المبلغ</span><span className="font-bold text-lg">{fmt(Number(amount))} ج</span></div>
                </div>
              )}

              {mode === 'send' && !creditMode && drawerBalance != null && Number(amount) > 0 && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
                  <p className="text-xs font-semibold">
                    سيتم إضافة {fmt(Number(amount) + (calcResult?.commission || 0) + (calcResult?.netFee || 0))} ج إلى الدرج (كاش من العميل) — المتوقع: {fmt(drawerBalance + Number(amount) + (calcResult?.commission || 0) + (calcResult?.netFee || 0))} ج
                  </p>
                </div>
              )}

              {mode === 'receive' && drawerBalance != null && Number(amount) > 0 && (
                <div className={`p-3 rounded-xl ${(Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0)) > drawerBalance ? 'bg-amber-50 text-amber-700' : 'bg-gray-50 text-gray-600'}`}>
                  <p className="text-xs font-semibold flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {(Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0)) > drawerBalance
                      ? `الدرج مش هيكفي لدفع المبلغ نقدًا للعميل — العجز: ${fmt((Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0)) - drawerBalance)} ج`
                      : `رصيد الدرج كافي — المتوقع بعد الدفع: ${fmt(drawerBalance - (Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0)))} ج`}
                  </p>
                  {(Number(amount) - (calcResult?.commission || 0) - (calcResult?.netFee || 0)) > drawerBalance && (
                    <input
                      value={drawerSource}
                      onChange={(e) => setDrawerSource(e.target.value)}
                      placeholder="مصدر العجز (اختياري — من جيبي / من بضاعة / سلفة / ...)"
                      className="w-full px-3 py-2 mt-2 border rounded-lg text-sm"
                    />
                  )}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={(() => {
                  if (submitting) return true;
                  if ((mode === 'send' || mode === 'receive') && !customerPhone) return true;
                  if (mode === 'transfer' && !transferToId) return true;
                  if (!amount || Number(amount) <= 0) return true;
                  if (mode === 'send' && !creditMode && Number(amount) > balance && balance >= 0) return true;
                  if (creditMode && !selectedCustomerId) return true;
                  return false;
                })()}
                className={`w-full py-3.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 ${mode === 'send' ? 'bg-red-600 text-white hover:bg-red-700' : mode === 'receive' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {submitting ? 'جارٍ التنفيذ...' : mode === 'send' ? 'تحويل للعميل' : mode === 'receive' ? 'استقبال من عميل' : 'تحويل'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">ملخص اليوم</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">إجمالي الوارد</span><span className="font-medium text-emerald-600">{fmt(today.todayDebits || 0)} ج</span></div>
              <div className="flex justify-between"><span className="text-gray-500">إجمالي المنصرف</span><span className="font-medium text-red-500">{fmt(today.todayCredits || 0)} ج</span></div>
              <div className="flex justify-between"><span className="text-gray-500">عدد المعاملات</span><span className="font-medium">{today.todayTransactions || 0}</span></div>
            </div>
          </div>

          {(mode === 'send' && !creditMode ? settings.commission_withdrawal : mode === 'receive' && !creditMode ? settings.commission_deposit : null)?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">نسب العمولة</h3>
              <div className="space-y-1.5 text-xs">
                {(mode === 'send' ? settings.commission_withdrawal : settings.commission_deposit).map((tier: any, i: number) => (
                  <div key={i} className="flex justify-between py-1 px-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-500">من {fmt(Number(tier.from))} إلى {tier.to ? fmt(Number(tier.to)) : 'غير محدود'}</span>
                    <span className="font-medium text-amber-700">{tier.type === 'fixed' ? `${fmt(Number(tier.value))} ج` : tier.type === 'percentage' ? `${Number(tier.value)}% (حد ${fmt(Number(tier.minFee || 0))}-${fmt(Number(tier.maxFee || 0))})` : `${tier.value} / ألف`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">آخر المعاملات</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {transactions.length === 0 && <p className="text-xs text-gray-400 text-center py-4">لا توجد معاملات</p>}
              {transactions.map((tx: any) => {
                const entry = tx.entries?.find((e: any) => e.accountId === id);
                const isDebit = entry?.entryType === 'DEBIT';
                const amt = entry?.amount?.toNumber ? entry.amount.toNumber() : entry?.amount || 0;
                return (
                  <div key={tx.id} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0 group">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400 truncate">{tx.reference}</p>
                      <p className="text-xs text-gray-500">{new Date(tx.createdAt).toLocaleTimeString()}</p>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button onClick={() => handleReverseTx(tx.id)} className="p-1 text-blue-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" title="عكس المعاملة">
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDeleteTx(tx.id)} className="p-1 text-red-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" title="حذف المعاملة">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <span className={`text-sm font-medium ${isDebit ? 'text-emerald-600' : 'text-red-500'}`}>
                        {isDebit ? '+' : '-'}{fmt(amt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}