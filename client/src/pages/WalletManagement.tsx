import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getAccounts, updateAccount, getAccountSettings,
  setCommission, setLimits as saveLimitsApi,
} from '../api/accounts';
import { Plus, X, ArrowLeft, Trash2 } from 'lucide-react';
import { createAccount, deactivateAccount } from '../api/accounts';

interface Tier { from: string; to: string; type: 'fixed' | 'per_thousand' | 'percentage'; value: string; minFee?: string; maxFee?: string; }

export default function WalletManagement() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [tab, setTab] = useState<'info' | 'withdraw' | 'deposit' | 'fees' | 'limits'>('info');
  const [, setSettings] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const [editName, setEditName] = useState('');
  const [editWalletId, setEditWalletId] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editColor, setEditColor] = useState('#10b981');
  const [withdrawTiers, setWithdrawTiers] = useState<Tier[]>([]);
  const [depositTiers, setDepositTiers] = useState<Tier[]>([]);
  const [sameNetworkTiers, setSameNetworkTiers] = useState<Tier[]>([]);
  const [crossNetworkTiers, setCrossNetworkTiers] = useState<Tier[]>([]);
  const [limits, setLimits] = useState<Record<string, any>>({});
  const [creating, setCreating] = useState<string | null>(null);
  const [feeSubTab, setFeeSubTab] = useState<'same' | 'cross'>('same');

  useEffect(() => {
    getAccounts().then(setAccounts);
  }, []);

  useEffect(() => {
    if (id) {
      setCreating(null);
      const acc = accounts.find((a) => a.id === id);
      if (acc) {
        setSelected(acc);
        setEditName(acc.name);
        setEditWalletId(acc.walletId || '');
        setEditImageUrl(acc.imageUrl || '');
        setEditColor(acc.color || '#10b981');
        getAccountSettings(id).then((s) => {
          setSettings(s);
          setWithdrawTiers(s.commission_withdrawal?.length ? s.commission_withdrawal : [{ from: '0', to: '', type: 'fixed', value: '' }]);
          setDepositTiers(s.commission_deposit?.length ? s.commission_deposit : [{ from: '0', to: '', type: 'fixed', value: '' }]);
          setSameNetworkTiers(s.commission_network_same?.length ? s.commission_network_same : [{ from: '0', to: '', type: 'fixed', value: '' }]);
          setCrossNetworkTiers(s.commission_network_cross?.length ? s.commission_network_cross : [{ from: '0', to: '', type: 'fixed', value: '' }]);
          setLimits(s.limits || {});
        });
      }
    }
  }, [id, accounts]);

  const showMsg = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleSaveInfo = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateAccount(id, { name: editName, color: editColor, walletId: editWalletId, imageUrl: editImageUrl });
      showMsg(t('common.saved'));
      getAccounts().then(setAccounts);
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleCreateAccount = async () => {
    if (!creating) return;
    setSaving(true);
    try {
      const code = `WALLET-${Date.now()}`;
      await createAccount({ name: editName, code, type: creating, walletId: editWalletId || undefined, imageUrl: editImageUrl || undefined, color: editColor });
      showMsg('تم إنشاء المحفظة');
      setCreating(null);
      getAccounts().then(setAccounts);
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleDeactivate = async () => {
    if (!id || !confirm('سيتم تعطيل المحفظة. هل أنت متأكد؟')) return;
    setSaving(true);
    try {
      await deactivateAccount(id);
      showMsg('تم تعطيل المحفظة');
      navigate('/owner');
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setEditImageUrl(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSaveTiers = async (type: 'withdrawal' | 'deposit') => {
    if (!id) return;
    setSaving(true);
    try {
      const tiers = type === 'withdrawal' ? withdrawTiers : depositTiers;
      await setCommission(id, type, tiers);
      showMsg(t('common.saved'));
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleSaveSameNetwork = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await setCommission(id, 'network_same', sameNetworkTiers);
      showMsg(t('common.saved'));
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleSaveCrossNetwork = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await setCommission(id, 'network_cross', crossNetworkTiers);
      showMsg(t('common.saved'));
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const handleSaveLimits = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await saveLimitsApi(id, limits);
      showMsg(t('common.saved'));
    } catch { showMsg(t('common.error')); } finally { setSaving(false); }
  };

  const addTier = (type: 'withdraw' | 'deposit' | 'same' | 'cross') => {
    const adder: Tier = { from: '', to: '', type: 'fixed', value: '' };
    if (type === 'withdraw') setWithdrawTiers([...withdrawTiers, adder]);
    else if (type === 'deposit') setDepositTiers([...depositTiers, adder]);
    else if (type === 'same') setSameNetworkTiers([...sameNetworkTiers, adder]);
    else setCrossNetworkTiers([...crossNetworkTiers, adder]);
  };

  const updateTier = (tiers: Tier[], setter: any, i: number, field: keyof Tier, value: string) => {
    const copy = [...tiers];
    (copy[i] as any)[field] = value;
    setter(copy);
  };

  const removeTier = (tiers: Tier[], setter: any, i: number) => {
    if (tiers.length <= 1) return;
    setter(tiers.filter((_, idx) => idx !== i));
  };

  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const accountNames: Record<string, string> = {
    WALLET_VODAFONE_CASH: 'wallets.vodafone', WALLET_ORANGE_CASH: 'wallets.orange',
    WALLET_ETISALAT_CASH: 'wallets.etisalat', WALLET_WE_PAY: 'wallets.wepay',
    CASH_DRAWER: 'wallets.cashDrawer',
  };

  const allTypes = ['WALLET_VODAFONE_CASH', 'WALLET_ORANGE_CASH', 'WALLET_ETISALAT_CASH', 'WALLET_WE_PAY', 'CASH_DRAWER'];

  const tabs = [
    { key: 'info', label: t('wallet.tabInfo') },
    { key: 'withdraw', label: t('wallet.tabWithdraw') },
    { key: 'deposit', label: t('wallet.tabDeposit') },
    { key: 'fees', label: t('wallet.tabFees') },
    { key: 'limits', label: t('wallet.tabLimits') },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/owner')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft className="h-5 w-5 text-gray-600" /></button>
        <h1 className="text-2xl font-bold text-gray-800">{t('wallet.title')}</h1>
      </div>

      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg === t('common.saved') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{msg}</div>}

      <div className="flex gap-6">
        <div className="w-64 shrink-0 space-y-1">
          {allTypes.map((type) => {
            const acc = accounts.find((a) => a.type === type);
            const isSelected = selected?.type === type;
            const missing = !acc;
            return (
              <button
                key={type}
                onClick={() => { if (missing) { setCreating(type); setSelected(null); navigate('/wallets'); setTab('info'); setEditName(t(accountNames[type] || type)); return; } setSelected(acc); navigate(`/wallets/${acc.id}`); }}
                className={`w-full text-right p-3 rounded-lg text-sm transition-colors ${isSelected ? 'bg-emerald-50 border border-emerald-200' : missing ? 'bg-gray-50 border border-dashed border-gray-300 opacity-60 hover:opacity-100' : 'hover:bg-gray-50 border border-transparent'}`}
                style={isSelected ? { borderColor: editColor } : {}}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: missing ? '#9ca3af' : (acc?.color || '#10b981') }} />
                  <span className={`font-medium ${missing ? 'text-gray-400' : 'text-gray-800'}`}>{t(accountNames[type] || type)}</span>
                </div>
                <div className={`text-xs mt-1 ${missing ? 'text-gray-400 italic' : 'text-gray-500'}`}>{missing ? 'غير مفعل - اضغط للتفعيل' : acc?.code || '-'}</div>
              </button>
            );
          })}
        </div>

        <div className="flex-1">
          {!selected && !creating ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500">{t('wallet.selectWallet')}</div>
          ) : (
            <div>
              <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
                {tabs.map(({ key, label }) => (
                  <button key={key} onClick={() => setTab(key as any)} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === key ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5">
                {tab === 'info' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-800">{t('wallet.basicInfo')}</h2>
                      {!id && (
                        <div className="flex items-center gap-2">
                          <button onClick={() => setCreating(null)} className="text-xs text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg">
                            {t('common.cancel')}
                          </button>
                          <button onClick={handleCreateAccount} disabled={saving} className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-xs font-medium">
                            {saving ? t('common.saving') : 'إنشاء المحفظة'}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700 w-32">{t('wallet.name')}</label>
                        <input value={editName} onChange={(e) => setEditName(e.target.value)} className="input flex-1" />
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700 w-32">رقم المحفظة</label>
                        <input value={editWalletId} onChange={(e) => setEditWalletId(e.target.value)} className="input flex-1 font-mono" placeholder="مثال: 01012345678" dir="ltr" />
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700 w-32">{t('wallet.color')}</label>
                        <div className="flex gap-2">
                          {colors.map((c) => (
                            <button key={c} onClick={() => setEditColor(c)} className="w-8 h-8 rounded-full border-2 transition-all" style={{ backgroundColor: c, borderColor: editColor === c ? '#333' : 'transparent' }} />
                          ))}
                          <input type="color" value={editColor} onChange={(e) => setEditColor(e.target.value)} className="w-8 h-8 p-0 border-0 cursor-pointer" />
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700 w-32">{t('wallet.image')}</label>
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center text-2xl" style={{ backgroundColor: editColor + '20', color: editColor }}>
                            {editImageUrl ? <img src={editImageUrl} alt="" className="w-full h-full object-cover" /> : editName?.charAt(0) || '?'}
                          </div>
                          <label className="text-sm text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer">
                            {t('wallet.chooseFile')}
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                          </label>
                          {editImageUrl && <button onClick={() => setEditImageUrl('')} className="text-xs text-red-500 hover:underline">إزالة</button>}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {id ? (
                          <button onClick={handleSaveInfo} disabled={saving} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium">
                            {saving ? t('common.saving') : t('common.save')}
                          </button>
                        ) : (
                          <button onClick={handleCreateAccount} disabled={saving} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium">
                            {saving ? t('common.saving') : 'إنشاء المحفظة'}
                          </button>
                        )}
                        {id && (
                          <button onClick={handleDeactivate} className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5">
                            <Trash2 className="h-4 w-4" /> تعطيل
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'withdraw' && (
                  <CommissionSection
                    title={t('wallet.withdrawCommissions')}
                    tiers={withdrawTiers}
                    onAdd={() => addTier('withdraw')}
                    onUpdate={(i: number, f: string, v: string) => updateTier(withdrawTiers, setWithdrawTiers, i, f as any, v)}
                    onRemove={(i: number) => removeTier(withdrawTiers, setWithdrawTiers, i)}
                    onSave={() => handleSaveTiers('withdrawal')}
                    saving={saving} t={t}
                    showPercentage
                  />
                )}

                {tab === 'deposit' && (
                  <CommissionSection
                    title={t('wallet.depositCommissions')}
                    tiers={depositTiers}
                    onAdd={() => addTier('deposit')}
                    onUpdate={(i: number, f: string, v: string) => updateTier(depositTiers, setDepositTiers, i, f as any, v)}
                    onRemove={(i: number) => removeTier(depositTiers, setDepositTiers, i)}
                    onSave={() => handleSaveTiers('deposit')}
                    saving={saving} t={t}
                  />
                )}

                {tab === 'fees' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">رسوم تحويل الشبكة</h2>
                    <p className="text-xs text-gray-500 mb-4">حدد رسوم التحويل بين المحافظ — داخل نفس الشبكة أو عبر شبكات مختلفة. كل قسم يدعم الشرائح (tiers) والنسبة المئوية مع حد أدنى/أقصى.</p>

                    <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-lg w-fit">
                      <button onClick={() => setFeeSubTab('same')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${feeSubTab === 'same' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
                        نفس الشبكة
                      </button>
                      <button onClick={() => setFeeSubTab('cross')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${feeSubTab === 'cross' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
                        شبكات مختلفة
                      </button>
                    </div>

                    {feeSubTab === 'same' && (
                      <FeeSection
                        title="رسوم تحويل نفس الشبكة"
                        tiers={sameNetworkTiers}
                        onAdd={() => addTier('same')}
                        onUpdate={(i: number, f: string, v: string) => {
                          const copy = [...sameNetworkTiers];
                          (copy[i] as any)[f] = v;
                          setSameNetworkTiers(copy);
                        }}
                        onRemove={(i: number) => {
                          if (sameNetworkTiers.length <= 1) return;
                          setSameNetworkTiers(sameNetworkTiers.filter((_, idx) => idx !== i));
                        }}
                        onSave={handleSaveSameNetwork}
                        saving={saving} t={t}
                      />
                    )}

                    {feeSubTab === 'cross' && (
                      <FeeSection
                        title="رسوم تحويل الشبكات المختلفة"
                        tiers={crossNetworkTiers}
                        onAdd={() => addTier('cross')}
                        onUpdate={(i: number, f: string, v: string) => {
                          const copy = [...crossNetworkTiers];
                          (copy[i] as any)[f] = v;
                          setCrossNetworkTiers(copy);
                        }}
                        onRemove={(i: number) => {
                          if (crossNetworkTiers.length <= 1) return;
                          setCrossNetworkTiers(crossNetworkTiers.filter((_, idx) => idx !== i));
                        }}
                        onSave={handleSaveCrossNetwork}
                        saving={saving} t={t}
                      />
                    )}
                  </div>
                )}

                {tab === 'limits' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">{t('wallet.transactionLimits')}</h2>
                    {['depositDaily', 'withdrawDaily', 'depositMonthly', 'withdrawMonthly'].map((key) => (
                      <div key={key} className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700 w-40">{t(`wallet.limit.${key}`)}</label>
                        <input type="number" value={limits[key]?.value || ''} onChange={(e) => setLimits({ ...limits, [key]: { ...limits[key], value: Number(e.target.value) } })} className="input w-32" />
                        <button onClick={() => setLimits({ ...limits, [key]: { ...limits[key], enabled: !(limits[key]?.enabled ?? true) } })} className={`relative w-10 h-5 rounded-full transition-colors ${(limits[key]?.enabled ?? true) ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(limits[key]?.enabled ?? true) ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>
                    ))}
                    <button onClick={handleSaveLimits} disabled={saving} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium">
                      {saving ? t('common.saving') : t('common.save')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CommissionSection({ title, tiers, onAdd, onUpdate, onRemove, onSave, saving, t, showPercentage }: {
  title: string; tiers: any[]; onAdd: () => void;
  onUpdate: (i: number, f: string, v: string) => void;
  onRemove: (i: number) => void;
  onSave: () => void; saving: boolean; t: any;
  showPercentage?: boolean;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>
      <p className="text-xs text-gray-500 mb-4">{t('wallet.commissionHint')}</p>
      <div className="space-y-2">
        {tiers.map((tier: Tier, i: number) => (
          <div key={i} className="flex gap-2 items-center">
            <input type="number" placeholder={t('wallet.from')} value={tier.from} onChange={(e) => onUpdate(i, 'from', e.target.value)} className="input w-24" />
            <span className="text-gray-400">-</span>
            <input type="number" placeholder={t('wallet.to')} value={tier.to} onChange={(e) => onUpdate(i, 'to', e.target.value)} className="input w-24" />
            <select value={tier.type} onChange={(e) => onUpdate(i, 'type', e.target.value)} className="input w-32">
              <option value="fixed">{t('wallet.commissionFixed')}</option>
              <option value="per_thousand">{t('wallet.commissionPerThousand')}</option>
              {showPercentage && <option value="percentage">نسبة %</option>}
            </select>
            <input type="number" placeholder={t('wallet.value')} value={tier.value} onChange={(e) => onUpdate(i, 'value', e.target.value)} className="input w-24" step="0.01" />
            {tiers.length > 1 && <button onClick={() => onRemove(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X className="h-4 w-4" /></button>}
          </div>
        ))}
      </div>
      <button onClick={onAdd} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
        <Plus className="h-4 w-4" /> {t('wallet.addTier')}
      </button>
      <button onClick={onSave} disabled={saving} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium block">
        {saving ? t('common.saving') : t('common.save')}
      </button>
    </div>
  );
}

function FeeSection({ title, tiers, onAdd, onUpdate, onRemove, onSave, saving, t }: {
  title: string; tiers: any[]; onAdd: () => void;
  onUpdate: (i: number, f: string, v: string) => void;
  onRemove: (i: number) => void;
  onSave: () => void; saving: boolean; t: any;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">{title}</h2>
      <div className="space-y-2">
        {tiers.map((tier: Tier, i: number) => (
          <div key={i} className="flex gap-2 items-center flex-wrap">
            <input type="number" placeholder={t('wallet.from')} value={tier.from} onChange={(e) => onUpdate(i, 'from', e.target.value)} className="input w-20" />
            <span className="text-gray-400">-</span>
            <input type="number" placeholder={t('wallet.to')} value={tier.to} onChange={(e) => onUpdate(i, 'to', e.target.value)} className="input w-20" />
            <select value={tier.type} onChange={(e) => onUpdate(i, 'type', e.target.value)} className="input w-28">
              <option value="fixed">ثابت</option>
              <option value="per_thousand">كل 1000</option>
              <option value="percentage">نسبة %</option>
            </select>
            <input type="number" placeholder="القيمة" value={tier.value} onChange={(e) => onUpdate(i, 'value', e.target.value)} className="input w-20" step="0.01" />
            {tier.type === 'percentage' && (
              <>
                <input type="number" placeholder="الحد الأدنى" value={tier.minFee ?? ''} onChange={(e) => onUpdate(i, 'minFee', e.target.value)} className="input w-24" step="0.01" />
                <input type="number" placeholder="الحد الأقصى" value={tier.maxFee ?? ''} onChange={(e) => onUpdate(i, 'maxFee', e.target.value)} className="input w-24" step="0.01" />
              </>
            )}
            {tiers.length > 1 && <button onClick={() => onRemove(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X className="h-4 w-4" /></button>}
          </div>
        ))}
      </div>
      <button onClick={onAdd} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
        <Plus className="h-4 w-4" /> إضافة شريحة
      </button>
      <button onClick={onSave} disabled={saving} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium block">
        {saving ? t('common.saving') : t('common.save')}
      </button>
    </div>
  );
}
