import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { trialRegister } from '../api/tenants';

export default function TrialRegister() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await trialRegister({ name, code, email, password, ownerName });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">تم إنشاء المحل بنجاح</h2>
          <p className="text-gray-500 mb-6">لديك 7 أيام تجريبية. يمكنك تسجيل الدخول الآن.</p>
          <button onClick={() => navigate('/login')} className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 font-medium">
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">IT-Cash POS</h1>
        <p className="text-gray-500 mb-6">جرب النظام مجاناً لمدة 7 أيام</p>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input placeholder="اسم المحل" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input placeholder="كود المحل (مثلاً my-store)" value={code} onChange={(e) => setCode(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input type="email" placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input placeholder="كلمة المرور" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input placeholder="اسم المالك" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">
            {loading ? 'جارٍ إنشاء المحل...' : 'ابدأ التجربة المجانية'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          لديك حساب بالفعل؟ <Link to="/login" className="text-emerald-600 hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}