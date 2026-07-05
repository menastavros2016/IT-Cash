import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getRoles, createRole, updateRole } from '../api/roles';
import { ArrowLeft, Plus, X, Pencil, Check, XCircle } from 'lucide-react';

const ALL_PERMISSIONS = [
  { key: 'dashboard:view', label: 'عرض لوحة التحكم' },
  { key: 'transactions:create', label: 'إنشاء معاملات' },
  { key: 'transactions:view', label: 'عرض المعاملات' },
  { key: 'wallets:view', label: 'عرض المحافظ' },
  { key: 'wallets:manage', label: 'إدارة المحافظ' },
  { key: 'customers:view', label: 'عرض العملاء' },
  { key: 'customers:create', label: 'إنشاء عملاء' },
  { key: 'shifts:open', label: 'فتح وردية' },
  { key: 'shifts:close', label: 'إغلاق وردية' },
  { key: 'shifts:view', label: 'عرض الورديات' },
  { key: 'users:view', label: 'عرض المستخدمين' },
  { key: 'users:create', label: 'إنشاء مستخدمين' },
  { key: 'users:edit', label: 'تعديل المستخدمين' },
  { key: 'users:delete', label: 'حذف المستخدمين' },
  { key: 'roles:view', label: 'عرض الأدوار' },
  { key: 'roles:manage', label: 'إدارة الأدوار' },
  { key: 'settings:view', label: 'عرض الإعدادات' },
  { key: 'settings:edit', label: 'تعديل الإعدادات' },
  { key: 'reports:view', label: 'عرض التقارير' },
  { key: 'fraud:view', label: 'عرض الاحتيال' },
  { key: 'fraud:resolve', label: 'حل بلاغات الاحتيال' },
  { key: 'reconciliation:create', label: 'إنشاء تسوية' },
  { key: 'reconciliation:view', label: 'عرض التسويات' },
  { key: 'sms:view', label: 'عرض الرسائل' },
];

export default function RolesPage({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);

  const fetch = async () => {
    setLoading(true);
    try {
      const data = await getRoles();
      setRoles(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const resetForm = () => {
    setName(''); setPermissions([]); setEditId(null); setShowForm(false); setError('');
  };

  const handleEdit = (role: any) => {
    setName(role.name);
    setPermissions(role.permissions || []);
    setEditId(role.id);
    setShowForm(true);
  };

  const togglePermission = (perm: string) => {
    setPermissions((p) => p.includes(perm) ? p.filter((x) => x !== perm) : [...p, perm]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await updateRole(editId, { name, permissions });
      } else {
        await createRole({ name, permissions });
      }
      resetForm();
      fetch();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error');
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft className="h-5 w-5 text-gray-600" /></button>
          <h1 className="text-2xl font-bold text-gray-800">{t('owner.roles')}</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> إضافة دور
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={resetForm}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg m-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">{editId ? 'تعديل دور' : 'إضافة دور'}</h2>
              <button onClick={resetForm}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="اسم الدور (مثلاً MANAGER)" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">الصلاحيات</label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_PERMISSIONS.map((perm) => (
                    <label key={perm.key} className="flex items-center gap-2 text-sm cursor-pointer p-1.5 rounded hover:bg-gray-50">
                      <input type="checkbox" checked={permissions.includes(perm.key)} onChange={() => togglePermission(perm.key)} className="rounded text-emerald-600 focus:ring-emerald-500" />
                      {perm.label}
                    </label>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">{editId ? 'حفظ التعديلات' : 'إضافة'}</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-500">
              <th className="text-right py-3 px-4">الدور</th>
              <th className="text-right py-3 px-4">عدد المستخدمين</th>
              <th className="text-right py-3 px-4">الصلاحيات</th>
              <th className="text-right py-3 px-4">الحالة</th>
              <th className="text-right py-3 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r: any) => (
              <tr key={r.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{r.name}</td>
                <td className="py-3 px-4 text-gray-500">{r._count?.users || 0}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {(r.permissions || []).slice(0, 4).map((p: string) => (
                      <span key={p} className="text-xs px-1.5 py-0.5 bg-gray-100 rounded">{p.split(':')[1] || p}</span>
                    ))}
                    {r.permissions?.length > 4 && <span className="text-xs text-gray-400">+{r.permissions.length - 4}</span>}
                  </div>
                </td>
                <td className="py-3 px-4">
                  {r.isActive ? <Check className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                </td>
                <td className="py-3 px-4">
                  <button onClick={() => handleEdit(r)} className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded"><Pencil className="h-4 w-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}