import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAccounts, getAccountBalance, getTodayMovements } from '../api/accounts';
import { getCurrentShift } from '../api/shifts';
import { ArrowUp, ArrowDown, TrendingUp, RefreshCw, Clock } from 'lucide-react';

const typeIcons: Record<string, string> = {
  WALLET_VODAFONE_CASH: 'V',
  WALLET_ORANGE_CASH: 'O',
  WALLET_ETISALAT_CASH: 'E',
  WALLET_WE_PAY: 'W',
  CASH_DRAWER: 'C',
};

export default function TransferCenter() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [balances, setBalances] = useState<Record<string, any>>({});
  const [movements, setMovements] = useState<Record<string, any>>({});
  const [currentShift, setCurrentShift] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      const [accs, shift] = await Promise.all([
        getAccounts().catch(() => { throw new Error('فشل تحميل المحافظ'); }),
        getCurrentShift().catch(() => null),
      ]);
      setAccounts(accs);
      setCurrentShift(shift);

      const balMap: Record<string, any> = {};
      const movMap: Record<string, any> = {};
      await Promise.all(accs.map(async (acc: any) => {
        try {
          const [bal, mov] = await Promise.all([
            getAccountBalance(acc.id).catch(() => null),
            getTodayMovements(acc.id).catch(() => null),
          ]);
          if (bal) balMap[acc.id] = bal;
          if (mov) movMap[acc.id] = mov;
        } catch {}
      }));
      setBalances(balMap);
      setMovements(movMap);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ');
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" /></div>;

  if (error && !accounts.length) {
    return <div className="py-10 text-center"><div className="bg-red-50 border border-red-200 rounded-xl p-5 max-w-md mx-auto"><p className="text-red-700 text-sm">{error}</p><button onClick={() => { setLoading(true); setError(''); fetchAll().finally(() => setLoading(false)); }} className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-xs">إعادة المحاولة</button></div></div>;
  }

  return (
    <div>
      {/* Shift Status Bar */}
      <div className={`rounded-xl p-3 mb-5 flex items-center justify-between ${currentShift ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
        <div className="flex items-center gap-2">
          <Clock className={`h-5 w-5 ${currentShift ? 'text-emerald-600' : 'text-red-500'}`} />
          <span className={`text-sm font-medium ${currentShift ? 'text-emerald-700' : 'text-red-700'}`}>
            {currentShift ? `الوردية مفتوحة (من ${new Date(currentShift.openedAt).toLocaleTimeString()})` : 'لا توجد وردية مفتوحة'}
          </span>
        </div>
        <button onClick={() => navigate('/shifts')} className="text-xs text-emerald-600 hover:bg-emerald-100 px-3 py-1.5 rounded-lg font-medium">
          {currentShift ? 'إدارة الوردية' : 'فتح وردية'}
        </button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">مركز التحويلات</h1>
        <button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600">
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> تحديث
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {accounts.filter(a => a.type !== 'CUSTOMER_TRANSACTIONS' && a.type !== 'BANK_ACCOUNT' && a.type !== 'EXPENSE' && a.type !== 'REVENUE').map((acc) => {
          const bal = balances[acc.id];
          const mov = movements[acc.id];
          const balance = bal?.balance?.toNumber ? bal.balance.toNumber() : bal?.balance || 0;
          const todayDebit = mov?.todayDebits || 0;
          const todayCredit = mov?.todayCredits || 0;
          const txCount = mov?.todayTransactions || 0;

          return (
            <button
              key={acc.id}
              onClick={() => navigate(`/transfer-center/${acc.id}`)}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-5 text-right border border-gray-100 hover:border-emerald-200 group"
            >
              {/* Card header: image + name + balance */}
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center text-xl font-bold">
                  {acc.imageUrl ? (
                    <img src={acc.imageUrl} alt={acc.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-emerald-700">{typeIcons[acc.type] || acc.name?.charAt(0) || '?'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 text-lg truncate">{acc.name}</h3>
                  {acc.walletId && <p className="text-xs text-gray-400 mt-0.5 font-mono">{acc.walletId}</p>}
                  <p className="text-xs text-gray-400 mt-0.5">{acc.code}</p>
                </div>
                <div className="text-left">
                  <p className="text-xs text-gray-500">الرصيد</p>
                  <p className={`text-lg font-bold ${balance >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    {balance.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">جنيه</p>
                </div>
              </div>

              {/* Today's movements */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-2">حركة اليوم ({txCount})</p>
                <div className="flex gap-4 text-sm">
                  <span className="flex items-center gap-1 text-emerald-600">
                    <ArrowUp className="h-3.5 w-3.5" /> {todayDebit.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-red-500">
                    <ArrowDown className="h-3.5 w-3.5" /> {todayCredit.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-blue-500">
                    <TrendingUp className="h-3.5 w-3.5" /> {txCount}
                  </span>
                </div>
              </div>

              {/* Quick action indicator */}
              <div className="mt-3 text-xs text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                اضغط للدخول إلى المحفظة ←
              </div>
            </button>
          );
        })}
      </div>

      {accounts.filter(a => a.type !== 'CUSTOMER_TRANSACTIONS' && a.type !== 'BANK_ACCOUNT' && a.type !== 'EXPENSE' && a.type !== 'REVENUE').length === 0 && (
        <div className="text-center py-20 text-gray-400">لا توجد محافظ مضافة</div>
      )}
    </div>
  );
}