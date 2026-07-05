import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSettings, saveSettings } from '../api/settings';
import { Save, Building2, Printer, LineChart, Settings2 } from 'lucide-react';

type Tab = 'store' | 'printing' | 'financial' | 'technical';

export default function SettingsPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('store');
  const [data, setData] = useState<Record<string, any>>({});
  const [dirty, setDirty] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getSettings().then((res) => {
      setData(res || {});
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const update = (key: string, value: any) => {
    setData((prev) => ({ ...prev, [key]: value }));
    if (!dirty.includes(key)) setDirty((prev) => [...prev, key]);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const payload: Record<string, any> = {};
      dirty.forEach((k) => { payload[k] = data[k]; });
      const res = await saveSettings(payload);
      setData(res);
      setDirty([]);
      setMsg(t('common.saved'));
      setTimeout(() => setMsg(''), 3000);
    } catch {
      setMsg(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'store', label: 'settings.tabs.store', icon: Building2 },
    { key: 'printing', label: 'settings.tabs.printing', icon: Printer },
    { key: 'financial', label: 'settings.tabs.financial', icon: LineChart },
    { key: 'technical', label: 'settings.tabs.technical', icon: Settings2 },
  ];

  const boolVal = (key: string) => data[key] === true || data[key] === 'true';

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t('settings.title')}</h1>
        <button onClick={handleSave} disabled={dirty.length === 0 || saving} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-medium">
          <Save className="h-4 w-4" /> {saving ? t('common.saving') : t('common.save')}
        </button>
      </div>

      {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg === t('common.saved') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{msg}</div>}

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === key ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
            <Icon className="h-4 w-4" /> {t(label)}
          </button>
        ))}
      </div>

      {tab === 'store' && (
        <div className="space-y-6">
          <Section title={t('settings.storeInfo')}>
            <Field label={t('settings.storeName')}><input value={data.storeName || ''} onChange={(e) => update('storeName', e.target.value)} className="input" /></Field>
            <Field label={t('settings.storeCode')}><input value={data.storeCode || ''} onChange={(e) => update('storeCode', e.target.value)} className="input" /></Field>
            <Field label={t('settings.storePhone')}><input value={data.storePhone || ''} onChange={(e) => update('storePhone', e.target.value)} className="input" /></Field>
            <Field label={t('settings.storeAddress')}><input value={data.storeAddress || ''} onChange={(e) => update('storeAddress', e.target.value)} className="input" /></Field>
            <Field label={t('settings.currency')}><input value={data.currency || 'EGP'} onChange={(e) => update('currency', e.target.value)} className="input" /></Field>
          </Section>
          <Section title={t('settings.generalSettings')}>
            <Toggle label={t('settings.enableShifts')} checked={boolVal('enableShifts')} onChange={(v) => update('enableShifts', v)} />
            <Toggle label={t('settings.multiUserShift')} checked={boolVal('multiUserShift')} onChange={(v) => update('multiUserShift', v)} />
            <Toggle label={t('settings.creditCustomers')} checked={boolVal('creditCustomers')} onChange={(v) => update('creditCustomers', v)} />
            <Toggle label={t('settings.shareCustomers')} checked={boolVal('shareCustomers')} onChange={(v) => update('shareCustomers', v)} />
            <Toggle label={t('settings.controlTransactionDate')} checked={boolVal('controlTransactionDate')} onChange={(v) => update('controlTransactionDate', v)} />
            <Toggle label={t('settings.restrictModification')} checked={boolVal('restrictModification')} onChange={(v) => update('restrictModification', v)} />
            <Toggle label={t('settings.duplicateAlert')} checked={boolVal('duplicateAlert')} onChange={(v) => update('duplicateAlert', v)} />
            <Toggle label={t('settings.capitalCenter')} checked={boolVal('capitalCenter')} onChange={(v) => update('capitalCenter', v)} />
            <Toggle label={t('settings.expenses')} checked={boolVal('expenses')} onChange={(v) => update('expenses', v)} />
            <Toggle label={t('settings.extTransfer')} checked={boolVal('extTransfer')} onChange={(v) => update('extTransfer', v)} />
            <Toggle label={t('settings.autoInternalTransfer')} checked={boolVal('autoInternalTransfer')} onChange={(v) => update('autoInternalTransfer', v)} />
            <Toggle label={t('settings.networkFee')} checked={boolVal('networkFee')} onChange={(v) => update('networkFee', v)} />
            <Toggle label="السماح بالسحب بدون رصيد كافي" checked={boolVal('allowOverdraft')} onChange={(v) => update('allowOverdraft', v)} />
          </Section>
        </div>
      )}

      {tab === 'printing' && (
        <div className="space-y-6">
          <Section title={t('settings.cardPrinting')}>
            <Toggle label={t('settings.showNameOnCard')} checked={boolVal('showNameOnCard')} onChange={(v) => update('showNameOnCard', v)} />
            <Toggle label={t('settings.showMaxReceive')} checked={boolVal('showMaxReceive')} onChange={(v) => update('showMaxReceive', v)} />
            <Toggle label={t('settings.showMaxTransfer')} checked={boolVal('showMaxTransfer')} onChange={(v) => update('showMaxTransfer', v)} />
            <Field label={t('settings.cardDesign')}>
              <select value={data.cardDesign || 'simple'} onChange={(e) => update('cardDesign', e.target.value)} className="input">
                <option value="simple">{t('settings.designSimple')}</option>
                <option value="modern">{t('settings.designModern')}</option>
                <option value="classic">{t('settings.designClassic')}</option>
              </select>
            </Field>
          </Section>
          <Section title={t('settings.receiptSettings')}>
            <Toggle label={t('settings.showLogo')} checked={boolVal('showLogo')} onChange={(v) => update('showLogo', v)} />
            <Toggle label={t('settings.showQR')} checked={boolVal('showQR')} onChange={(v) => update('showQR', v)} />
            <Field label={t('settings.printScope')}>
              <select value={data.printScope || 'all'} onChange={(e) => update('printScope', e.target.value)} className="input">
                <option value="all">{t('settings.scopeAll')}</option>
                <option value="today">{t('settings.scopeToday')}</option>
                <option value="shift">{t('settings.scopeShift')}</option>
              </select>
            </Field>
            <Field label={t('settings.qrLink')}><input value={data.qrLink || ''} onChange={(e) => update('qrLink', e.target.value)} className="input" /></Field>
          </Section>
          <Section title="محتوى الإيصال">
            <Toggle label="إظهار اسم العميل" checked={boolVal('showCustomerName')} onChange={(v) => update('showCustomerName', v)} />
            <Toggle label="إظهار رقم العميل" checked={boolVal('showCustomerPhone')} onChange={(v) => update('showCustomerPhone', v)} />
            <Toggle label="إظهار البيان" checked={boolVal('showDescription')} onChange={(v) => update('showDescription', v)} />
            <Toggle label="إظهار رقم المرجع" checked={boolVal('showReference')} onChange={(v) => update('showReference', v)} />
            <Toggle label="إظهار التاريخ والوقت" checked={boolVal('showDateTime')} onChange={(v) => update('showDateTime', v)} />
            <Toggle label="إظهار التذييل" checked={boolVal('showFooter')} onChange={(v) => update('showFooter', v)} />
            <Field label="نص التذييل"><input value={data.footerText || 'شكراً لتعاملكم'} onChange={(e) => update('footerText', e.target.value)} className="input" /></Field>
            <Field label="عرض الطباعة">
              <select value={data.printWidth || '80mm'} onChange={(e) => update('printWidth', e.target.value)} className="input">
                <option value="58mm">58 مم (طابعة حرارية)</option>
                <option value="80mm">80 مم (طابعة عادية)</option>
                <option value="A4">A4 (ورق)</option>
              </select>
            </Field>
          </Section>
        </div>
      )}

      {tab === 'financial' && (
        <div className="space-y-6">
          <Section title={t('settings.capitalCenter')}>
            <Toggle label={t('settings.autoSnapshots')} checked={boolVal('autoSnapshots')} onChange={(v) => update('autoSnapshots', v)} />
            <Toggle label={t('settings.manualSnapshots')} checked={boolVal('manualSnapshots')} onChange={(v) => update('manualSnapshots', v)} />
            <Field label={t('settings.snapshotRetentionHours')}>
              <input type="number" value={data.snapshotRetentionHours || 24} onChange={(e) => update('snapshotRetentionHours', Number(e.target.value))} className="input w-32" />
            </Field>
            <Field label={t('settings.authorizedUsers')}><input value={data.authorizedUsers || ''} onChange={(e) => update('authorizedUsers', e.target.value)} className="input" placeholder="user1@,user2@" /></Field>
          </Section>
        </div>
      )}

      {tab === 'technical' && (
        <div className="space-y-6">
          <Section title={t('settings.backup')}>
            <Toggle label={t('settings.autoBackup')} checked={boolVal('autoBackup')} onChange={(v) => update('autoBackup', v)} />
            <Field label={t('settings.backupIntervalMinutes')}>
              <input type="number" value={data.backupIntervalMinutes || 60} onChange={(e) => update('backupIntervalMinutes', Number(e.target.value))} className="input w-32" min="5" max="1440" />
            </Field>
            {data.lastBackupAt && <p className="text-sm text-gray-500">{t('settings.lastBackup')}: {new Date(data.lastBackupAt).toLocaleString()}</p>}
          </Section>
          <Section title={t('settings.appSettings')}>
            <Toggle label={t('settings.allowChangeEmployee')} checked={boolVal('allowChangeEmployee')} onChange={(v) => update('allowChangeEmployee', v)} />
            <Field label={t('settings.maxBalanceDiff')}>
              <input type="number" value={data.maxBalanceDiff || 100} onChange={(e) => update('maxBalanceDiff', Number(e.target.value))} className="input w-32" />
            </Field>
            <Toggle label={t('settings.enableOTP')} checked={boolVal('enableOTP')} onChange={(v) => update('enableOTP', v)} />
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-3 border-b">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <label className="text-sm font-medium text-gray-700 w-48 shrink-0">{label}</label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-700">{label}</span>
      <button onClick={() => onChange(!checked)} className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-emerald-500' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}
