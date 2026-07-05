import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getUsers, createUser, updateUser, deleteUser } from '../api/users';
import { getRoles } from '../api/roles';
import { ArrowLeft, Plus, X, Pencil, Trash2 } from 'lucide-react';

export default function UsersPage({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [roleId, setRoleId] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const [u, r] = await Promise.all([getUsers(), getRoles()]);
      setUsers(u || []);
      setRoles(r || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const resetForm = () => {
    setEmail(''); setPassword(''); setName(''); setRoleId(''); setEditId(null); setShowForm(false); setError('');
  };

  const handleEdit = (user: any) => {
    setEmail(user.email);
    setName(user.name);
    setRoleId(user.roleId);
    setEditId(user.id);
    setPassword('');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        const data: any = { email, name, roleId };
        if (password) data.password = password;
        await updateUser(editId, data);
      } else {
        await createUser({ email, password, name, roleId });
      }
      resetForm();
      fetch();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteUser(id);
      fetch();
    } catch {}
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft className="h-5 w-5 text-gray-600" /></button>
          <h1 className="text-2xl font-bold text-gray-800">{t('owner.employees')}</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> إضافة موظف
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={resetForm}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">{editId ? 'تعديل موظف' : 'إضافة موظف'}</h2>
              <button onClick={resetForm}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="الاسم" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input type="email" placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input placeholder={editId ? 'كلمة المرور (اترك فارغاً إن لم ترد التغيير)' : 'كلمة المرور'} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={!editId} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              <select value={roleId} onChange={(e) => setRoleId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="">اختر الدور</option>
                {roles.map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium">{editId ? 'حفظ التعديلات' : 'إضافة'}</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-500">
              <th className="text-right py-3 px-4">{t('login.name')}</th>
              <th className="text-right py-3 px-4">{t('login.email')}</th>
              <th className="text-right py-3 px-4">الدور</th>
              <th className="text-right py-3 px-4">الحالة</th>
              <th className="text-right py-3 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{u.name}</td>
                <td className="py-3 px-4 text-gray-500">{u.email}</td>
                <td className="py-3 px-4"><span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">{u.role?.name}</span></td>
                <td className="py-3 px-4">{u.isActive ? <span className="text-emerald-600 text-xs">نشط</span> : <span className="text-red-600 text-xs">موقوف</span>}</td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(u)} className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded"><Pencil className="h-4 w-4 inline" /></button>
                    <button onClick={() => handleDelete(u.id)} className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"><Trash2 className="h-4 w-4 inline" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}