import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTenants, createTenant, setSubscription, toggleTenantStatus } from '../api/tenants';
import { Plus, X, Check, XCircle } from 'lucide-react';

export default function Stores() {
  const { t } = useTranslation();
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showSubForm, setShowSubForm] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ownerName, setOwnerName] = useState('');

  const [plan, setPlan] = useState('MONTHLY');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getTenants();
      setTenants(Array.isArray(data) ? data : data?.value || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await createTenant({ name, code, email, password, ownerName });
      setShowForm(false);
      setName(''); setCode(''); setEmail(''); setPassword(''); setOwnerName('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error');
    }
  };

  const handleSubscription = async (tenantId: string) => {
    try {
      await setSubscription(tenantId, { plan, startDate, endDate });
      setShowSubForm(null);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error');
    }
  };

  const handleToggle = async (tenantId: string) => {
    try {
      await toggleTenantStatus(tenantId);
      fetchData();
    } catch (err: any) { }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('owner.title')} - المحلات</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> إنشاء محل جديد
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">إنشاء محل جديد</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input placeholder="اسم المحل" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input placeholder="كود المحل (مثلاً store-1)" value={code} onChange={(e) => setCode(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input type="email" placeholder="البريد الإلكتروني للمالك" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input placeholder="كلمة المرور" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input placeholder="اسم المالك" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">إنشاء</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-500">
              <th className="text-right py-3 px-4">المحل</th>
              <th className="text-right py-3 px-4">الكود</th>
              <th className="text-right py-3 px-4">المستخدمين</th>
              <th className="text-right py-3 px-4">الباقة</th>
              <th className="text-right py-3 px-4">تاريخ الانتهاء</th>
              <th className="text-right py-3 px-4">الحالة</th>
              <th className="text-right py-3 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((t: any) => (
              <tr key={t.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{t.name}</td>
                <td className="py-3 px-4 text-gray-500">{t.code}</td>
                <td className="py-3 px-4 text-gray-500">{t._count?.users || 0}</td>
                <td className="py-3 px-4">
                  {t.subscription ? (
                    <span className={`text-xs px-2 py-1 rounded-full ${t.subscription.plan === 'TRIAL' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                      {t.subscription.plan}
                    </span>
                  ) : <span className="text-xs text-gray-400">-</span>}
                </td>
                <td className="py-3 px-4 text-sm">
                  {t.subscription ? new Date(t.subscription.endDate).toLocaleDateString() : '-'}
                </td>
                <td className="py-3 px-4">
                  {t.isActive ? (
                    <span className="flex items-center gap-1 text-emerald-600 text-xs"><Check className="h-3 w-3" /> نشط</span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-600 text-xs"><XCircle className="h-3 w-3" /> موقوف</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => { setShowSubForm(showSubForm === t.id ? null : t.id); setPlan('MONTHLY'); setStartDate(''); setEndDate(''); }} className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded">
                      {t.subscription ? 'تعديل الاشتراك' : 'إضافة اشتراك'}
                    </button>
                    <button onClick={() => handleToggle(t.id)} className="text-xs text-orange-600 hover:bg-orange-50 px-2 py-1 rounded">
                      {t.isActive ? 'إيقاف' : 'تفعيل'}
                    </button>
                  </div>
                  {showSubForm === t.id && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg space-y-2">
                      <select value={plan} onChange={(e) => setPlan(e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm">
                        <option value="TRIAL">تجريبي (7 أيام)</option>
                        <option value="MONTHLY">شهري</option>
                        <option value="QUARTERLY">ربع سنوي</option>
                        <option value="SEMI_ANNUAL">نصف سنوي</option>
                        <option value="ANNUAL">سنوي</option>
                      </select>
                      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} placeholder="تاريخ البداية" className="w-full px-2 py-1.5 border rounded text-sm" />
                      <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} placeholder="تاريخ النهاية" className="w-full px-2 py-1.5 border rounded text-sm" />
                      <button onClick={() => handleSubscription(t.id)} className="w-full bg-emerald-600 text-white py-1.5 rounded text-sm">حفظ</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}