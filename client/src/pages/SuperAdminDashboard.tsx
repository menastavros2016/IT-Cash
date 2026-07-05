import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTenants } from '../api/tenants';
import { Store, Plus, Users, Activity } from 'lucide-react';

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getTenants()
      .then((data) => setTenants(Array.isArray(data) ? data : data?.value || []))
      .finally(() => setLoading(false));
  }, []);

  const activeTenants = tenants.filter((t) => t.isActive);
  const totalUsers = tenants.reduce((sum, t) => sum + (t._count?.users || 0), 0);

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">لوحة التحكم الرئيسية</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 rounded-lg"><Store className="h-6 w-6 text-emerald-700" /></div>
          <div><div className="text-2xl font-bold text-gray-800">{tenants.length}</div><div className="text-sm text-gray-500">إجمالي المحلات</div></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-lg"><Activity className="h-6 w-6 text-blue-700" /></div>
          <div><div className="text-2xl font-bold text-gray-800">{activeTenants.length}</div><div className="text-sm text-gray-500">المحلات النشطة</div></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-lg"><Users className="h-6 w-6 text-purple-700" /></div>
          <div><div className="text-2xl font-bold text-gray-800">{totalUsers}</div><div className="text-sm text-gray-500">إجمالي المستخدمين</div></div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">جميع المحلات</h2>
        <button onClick={() => navigate('/stores')} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> إدارة المحلات
        </button>
      </div>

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
                <td className="py-3 px-4 text-sm">{t.subscription ? new Date(t.subscription.endDate).toLocaleDateString() : '-'}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${t.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {t.isActive ? 'نشط' : 'موقوف'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}