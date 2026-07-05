import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wallet, Sparkles, Shield, ArrowLeft } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('123456');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) await register(email, password, name);
      else await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || t('login.error'));
    }
  };

  return (
    <div className="auth-bg min-h-screen flex items-center justify-center p-4" dir={dir}>
      {/* Floating orbs */}
      <div className="orb w-96 h-96 bg-indigo-500 top-[-5%] left-[-5%] animate-float" />
      <div className="orb w-80 h-80 bg-pink-500 bottom-[-5%] right-[-5%] animate-float-delayed" />
      <div className="orb w-64 h-64 bg-amber-500 top-[40%] right-[10%] animate-float" style={{ animationDelay: '-3s' }} />

      {/* Floating shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-[15%] w-3 h-3 rounded-full bg-indigo-400/20 animate-float" />
        <div className="absolute top-40 right-[20%] w-2 h-2 rounded-full bg-pink-400/20 animate-float-delayed" />
        <div className="absolute bottom-32 left-[25%] w-4 h-4 rounded-full bg-amber-400/15 animate-float" style={{ animationDelay: '-2s' }} />
        <div className="absolute top-60 left-[40%] w-1.5 h-1.5 rounded-full bg-cyan-400/20 animate-float-delayed" />
      </div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/10 shadow-xl mb-4">
            <Wallet className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">IT-Cash POS</h1>
          <p className="text-indigo-200/70 text-sm mt-1">Smart Financial Management</p>
        </div>

        {/* Card */}
        <div className="glass-dark rounded-3xl p-8 shadow-2xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {isRegister ? t('login.register') : t('login.login')}
            </h2>
            <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse-glow" />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-3 rounded-xl mb-4 text-sm flex items-center gap-2 animate-shake">
              <Shield className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-400 mb-1.5 block">{t('login.email')}</label>
              <input
                type="email"
                placeholder={t('login.email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-400 mb-1.5 block">{t('login.password')}</label>
              <input
                type="password"
                placeholder={t('login.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
              />
            </div>
            {isRegister && (
              <div>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block">{t('login.name')}</label>
                <input
                  type="text"
                  placeholder={t('login.name')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
                />
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full !py-3.5 mt-2"
            >
              {isRegister ? t('login.register') : t('login.login')}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            <p className="text-center text-sm text-gray-400">
              {isRegister ? t('login.haveAccount') : t('login.noAccount')}
              <button
                onClick={() => { setIsRegister(!isRegister); setError(''); }}
                className="text-indigo-400 hover:text-indigo-300 mr-1.5 font-medium transition-colors"
              >
                {isRegister ? t('login.switchLogin') : t('login.switchRegister')}
              </button>
            </p>
            {!isRegister && (
              <a
                href="/trial"
                className="flex items-center justify-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                تجربة مجانية لمدة 7 أيام
              </a>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-600 text-xs mt-6">
          IT-Cash POS v2.0 &mdash; Secure &middot; Smart &middot; Fast
        </p>
      </div>
    </div>
  );
}
