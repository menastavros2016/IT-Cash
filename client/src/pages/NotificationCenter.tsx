import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getNotifications, getUnreadCount, markRead, markAllRead } from '../api/notifications';
import { Bell, BellRing, Check, AlertTriangle, DollarSign, CreditCard, Info, Shield, Clock } from 'lucide-react';

const TYPE_ICONS: Record<string, any> = {
  WALLET_LIMIT_DAILY: AlertTriangle,
  WALLET_LIMIT_MONTHLY: AlertTriangle,
  WALLET_LOW_BALANCE: DollarSign,
  CUSTOMER_CREDIT_LIMIT: CreditCard,
  CUSTOMER_DAILY_LIMIT: CreditCard,
  CUSTOMER_MONTHLY_LIMIT: CreditCard,
  SYSTEM_ANNOUNCEMENT: Info,
  SUSPICIOUS_ACTIVITY: Shield,
};

const TYPE_COLORS: Record<string, string> = {
  WALLET_LIMIT_DAILY: 'border-l-red-500 bg-red-50',
  WALLET_LIMIT_MONTHLY: 'border-l-red-500 bg-red-50',
  WALLET_LOW_BALANCE: 'border-l-amber-500 bg-amber-50',
  CUSTOMER_CREDIT_LIMIT: 'border-l-orange-500 bg-orange-50',
  CUSTOMER_DAILY_LIMIT: 'border-l-orange-500 bg-orange-50',
  CUSTOMER_MONTHLY_LIMIT: 'border-l-orange-500 bg-orange-50',
  SYSTEM_ANNOUNCEMENT: 'border-l-blue-500 bg-blue-50',
  SUSPICIOUS_ACTIVITY: 'border-l-red-500 bg-red-50',
};

export default function NotificationCenter() {
  useTranslation();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [typeFilter, setTypeFilter] = useState('');

  const load = async () => {
    const params: any = { limit: 100 };
    if (filter === 'unread') params.isRead = 'false';
    if (typeFilter) params.type = typeFilter;
    const [list, countData] = await Promise.all([
      getNotifications(params),
      getUnreadCount(),
    ]);
    setNotifications(list || []);
    setUnreadCount(countData?.count || 0);
  };

  useEffect(() => { load(); }, [filter, typeFilter]);

  const handleMarkRead = async (id: string) => {
    await markRead(id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount(Math.max(0, unreadCount - 1));
  };

  const handleMarkAll = async () => {
    await markAllRead();
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div className="p-4 max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          {unreadCount > 0 ? <BellRing className="h-6 w-6 text-amber-500" /> : <Bell className="h-6 w-6" />}
          التنبيهات {unreadCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount}</span>}
        </h1>
        {unreadCount > 0 && (
          <button onClick={handleMarkAll} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
            <Check className="h-4 w-4" /> تحديد الكل كمقروء
          </button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'unread'].map((f) => (
          <button key={f} onClick={() => setFilter(f as any)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
            {f === 'all' ? 'الكل' : 'غير مقروء'}
          </button>
        ))}
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input w-auto py-1.5 text-sm">
          <option value="">كل الأنواع</option>
          <option value="WALLET_LIMIT_DAILY">حدود المحافظ</option>
          <option value="WALLET_LOW_BALANCE">رصيد منخفض</option>
          <option value="CUSTOMER_CREDIT_LIMIT">حدود العملاء</option>
          <option value="SYSTEM_ANNOUNCEMENT">إعلانات</option>
          <option value="SUSPICIOUS_ACTIVITY">نشاط مشبوه</option>
        </select>
      </div>

      <div className="space-y-2">
        {notifications.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Bell className="h-16 w-16 mx-auto mb-3 opacity-30" />
            <p>لا توجد تنبيهات</p>
          </div>
        )}
        {notifications.map((n) => {
          const Icon = TYPE_ICONS[n.type] || Info;
          const colorClass = TYPE_COLORS[n.type] || 'border-l-gray-300 bg-gray-50';
          return (
            <div key={n.id} className={`relative border-l-4 rounded-xl p-4 ${colorClass} ${!n.isRead ? 'ring-1 ring-indigo-200' : ''}`}>
              <div className="flex gap-3">
                <Icon className={`h-5 w-5 mt-0.5 ${!n.isRead ? 'text-indigo-600' : 'text-gray-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm ${!n.isRead ? 'font-bold text-gray-900' : 'text-gray-700'}`}>{n.title}</div>
                  {n.body && <p className="text-xs text-gray-500 mt-1">{n.body}</p>}
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <Clock className="h-3 w-3" />
                    <span>{new Date(n.createdAt).toLocaleString('ar-EG')}</span>
                    <span className="px-1.5 py-0.5 rounded bg-gray-200 text-gray-600 text-[10px]">{n.type}</span>
                  </div>
                </div>
                {!n.isRead && (
                  <button onClick={() => handleMarkRead(n.id)} className="p-1.5 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg self-start" title="تحديد كمقروء">
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
