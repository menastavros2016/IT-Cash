import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getCurrentShift, getShifts, openShift, closeShift } from '../api/shifts';
import { ArrowUp, ArrowDown, TrendingUp, DollarSign, Clock, XCircle } from 'lucide-react';

export default function Shifts() {
  const { t } = useTranslation();
  const [current, setCurrent] = useState<any>(null);
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [closingNote, setClosingNote] = useState('');
  const [confirmDiscrepancy, setConfirmDiscrepancy] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        getCurrentShift().catch(() => null),
        getShifts().catch(() => []),
      ]);
      setCurrent(c);
      setShifts(s || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleOpen = async () => {
    setError('');
    try {
      await openShift(Number(amount));
      setAmount('');
      fetch();
    } catch (err: any) {
      setError(err.response?.data?.message || t('shifts.failed'));
    }
  };

  const handleClose = async () => {
    setError('');
    const closingBalance = Number(amount) || current?.currentBalance || 0;
    if (current && closingBalance !== current.currentBalance && !confirmDiscrepancy) {
      setError(`الرصيد المتوقع ${current.currentBalance?.toLocaleString()} ج يختلف عن المدخل ${closingBalance.toLocaleString()} ج. استخدم زر "تأكيد التسوية" للمتابعة`);
      return;
    }
    try {
      await closeShift(closingBalance, closingNote || undefined);
      setAmount('');
      setClosingNote('');
      setConfirmDiscrepancy(false);
      fetch();
    } catch (err: any) {
      setError(err.response?.data?.message || t('shifts.failed'));
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">إدارة الورديات</h1>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}

      {/* Current Shift Card */}
      {current ? (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6 border-r-4 border-emerald-500">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-gray-800">الوردية الحالية (مفتوحة)</h2>
            </div>
            <span className="text-xs text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full font-medium">نشطة</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">رصيد الافتتاح</p>
              <p className="text-lg font-bold text-gray-800">{current.openingBalance?.toLocaleString() || 0} <span className="text-sm font-normal text-gray-400">ج</span></p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-xs text-emerald-600 mb-1 flex items-center gap-1"><ArrowUp className="h-3 w-3" /> إجمالي الإيداعات</p>
              <p className="text-lg font-bold text-emerald-700">{current.totalDeposits?.toLocaleString() || 0} <span className="text-sm font-normal text-emerald-400">ج</span></p>
            </div>
            <div className="bg-red-50 rounded-xl p-3">
              <p className="text-xs text-red-600 mb-1 flex items-center gap-1"><ArrowDown className="h-3 w-3" /> إجمالي السحوبات</p>
              <p className="text-lg font-bold text-red-600">{current.totalWithdrawals?.toLocaleString() || 0} <span className="text-sm font-normal text-red-400">ج</span></p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-blue-600 mb-1 flex items-center gap-1"><TrendingUp className="h-3 w-3" /> الرصيد المتوقع</p>
              <p className="text-lg font-bold text-blue-700">{current.currentBalance?.toLocaleString() || 0} <span className="text-sm font-normal text-blue-400">ج</span></p>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <span>عدد المعاملات: {current.totalTransactions || 0}</span>
            <span>تاريخ الفتح: {new Date(current.openedAt).toLocaleString('ar-EG')}</span>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              placeholder={`الرصيد الختامي (يقترح: ${current.currentBalance?.toLocaleString() || 0})`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button onClick={handleClose} className="bg-red-600 text-white px-6 py-2.5 rounded-xl hover:bg-red-700 text-sm font-medium flex items-center gap-1.5 whitespace-nowrap">
              <XCircle className="h-4 w-4" /> إغلاق الوردية
            </button>
          </div>

          {/* Discrepancy warning */}
          {Number(amount) > 0 && current.currentBalance != null && Number(amount) !== current.currentBalance && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-sm text-amber-700 font-medium mb-2">⚠️ يوجد فرق بين الرصيد المتوقع والمدخل</p>
              <div className="flex gap-4 text-xs text-amber-600 mb-2">
                <span>متوقع: <strong>{current.currentBalance.toLocaleString()} ج</strong></span>
                <span>مدخل: <strong>{Number(amount).toLocaleString()} ج</strong></span>
                <span className="font-bold">الفرق: {Number(amount) - current.currentBalance >= 0 ? '+' : ''}{(Number(amount) - current.currentBalance).toLocaleString()} ج</span>
              </div>
              <input
                value={closingNote}
                onChange={(e) => setClosingNote(e.target.value)}
                placeholder="سبب الفرق (مطلوب)"
                className="w-full px-3 py-2 border rounded-lg text-sm mb-2 focus:ring-2 focus:ring-amber-500 outline-none"
              />
              <label className="flex items-center gap-2 text-xs text-amber-700 cursor-pointer">
                <input type="checkbox" checked={confirmDiscrepancy} onChange={(e) => setConfirmDiscrepancy(e.target.checked)} className="rounded" />
                أوافق على إغلاق الوردية بهذا الفرق
              </label>
            </div>
          )}

          <p className="text-xs text-gray-400 mt-2">اترك الحقل فارغاً لاستخدام الرصيد المتوقع تلقائياً</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6 border-r-4 border-red-300">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-800">لا توجد وردية مفتوحة</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">يجب فتح وردية قبل البدء في أي معاملات (إيداع/سحب/تحويل)</p>
          <div className="flex gap-2">
            <input type="number" placeholder="رصيد الافتتاح" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-48 px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            <button onClick={handleOpen} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 text-sm font-medium flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" /> فتح وردية
            </button>
          </div>
        </div>
      )}

      {/* Shifts History */}
      {shifts.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-800">سجل الورديات</h3>
          </div>
          <div className="divide-y">
            {shifts.map((s: any) => {
              const diff = s.closingBalance != null && s.openingBalance != null ? s.closingBalance - s.openingBalance : 0;
              return (
                <div key={s.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${s.status === 'OPEN' ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800">{s.user?.name || '-'}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'OPEN' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{s.status === 'OPEN' ? 'مفتوحة' : 'مغلقة'}</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {new Date(s.openedAt).toLocaleString('ar-EG')}{s.closedAt ? ` → ${new Date(s.closedAt).toLocaleString('ar-EG')}` : ''}
                        </div>
                        {s.status === 'CLOSED' && (
                          <div className="flex gap-4 mt-2 text-xs">
                            <span>افتتاح: <strong>{s.openingBalance?.toLocaleString()} ج</strong></span>
                            <span>ختامي: <strong>{s.closingBalance?.toLocaleString()} ج</strong></span>
                            <span className={diff >= 0 ? 'text-emerald-600' : 'text-red-500'}>
                              الفرق: {diff >= 0 ? '+' : ''}{diff.toLocaleString()} ج
                            </span>
                          </div>
                        )}
                        {s.totalTransactions > 0 && (
                          <div className="flex gap-3 mt-1.5 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3 text-emerald-500" /> إيداع: {s.totalDeposits?.toLocaleString()} ج</span>
                            <span className="flex items-center gap-1"><ArrowDown className="h-3 w-3 text-red-500" /> سحب: {s.totalWithdrawals?.toLocaleString()} ج</span>
                            <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-blue-500" /> معاملات: {s.totalTransactions}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString('ar-EG')}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}