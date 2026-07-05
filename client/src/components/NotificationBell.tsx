import { useEffect, useState, useRef } from 'react';
import { getNotifications, getUnreadCount, markRead } from '../api/notifications';
import { Bell, BellRing, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [cnt, list] = await Promise.all([
        getUnreadCount(),
        getNotifications({ isRead: 'false', limit: 5 }),
      ]);
      setUnread(cnt?.count || 0);
      setItems(list || []);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMark = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await markRead(id);
    setUnread(Math.max(0, unread - 1));
    setItems(items.filter(i => i.id !== id));
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
        {unread > 0 ? <BellRing className="h-5 w-5 text-amber-500" /> : <Bell className="h-5 w-5" />}
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border z-50 overflow-hidden">
          <div className="p-3 border-b">
            <div className="text-sm font-bold text-gray-700">التنبيهات</div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {items.length === 0 && (
              <div className="p-6 text-center text-sm text-gray-400">لا توجد تنبيهات جديدة</div>
            )}
            {items.map((n) => (
              <div key={n.id} className="flex items-start gap-2 px-3 py-2.5 hover:bg-gray-50 border-b last:border-0 cursor-pointer" onClick={() => { setOpen(false); navigate('/notifications'); }}>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 truncate">{n.title}</div>
                  {n.body && <div className="text-xs text-gray-500 truncate">{n.body}</div>}
                </div>
                <button onClick={(e) => handleMark(n.id, e)} className="p-1 text-gray-300 hover:text-indigo-500 shrink-0">
                  <Check className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="p-2 border-t">
            <button onClick={() => { setOpen(false); navigate('/notifications'); }} className="w-full text-center text-sm text-indigo-600 py-1.5 hover:bg-indigo-50 rounded-lg font-medium">
              عرض الكل
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
