import React from 'react';
import { Cloud, RefreshCw, Mail, Download, ShieldCheck, X, Trash2 } from 'lucide-react';
import { SmartStockLogo, CLOUDS } from './data';

export function SettingsPanel({ t, enabledClouds, setEnabledClouds, webdavUrl, setWebdavUrl, recipientEmail, setRecipientEmail, onSyncAll, onExportCsv, onSendEmail, onClearAll }) {
  return (
    <div className="space-y-3.5">
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm flex items-center gap-1.5"><Cloud className="w-4 h-4 text-blue-600" /><span>{t.cloudConfig}</span></h2>
          <button onClick={onSyncAll} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /><span>{t.syncCloud}</span></button>
        </div>
        <div className="space-y-2">
          {CLOUDS.map((cp) => (
            <label key={cp.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div><p className="text-xs font-semibold">{cp.name}</p><p className="text-[10px] text-slate-400">{cp.desc}</p></div>
              <input type="checkbox" checked={!!enabledClouds[cp.id]} onChange={(e) => setEnabledClouds({ ...enabledClouds, [cp.id]: e.target.checked })} className="w-4 h-4 accent-blue-600" />
            </label>
          ))}
        </div>
        {enabledClouds.webdav && <input value={webdavUrl} onChange={(e) => setWebdavUrl(e.target.value)} placeholder={t.webdavUrl} className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-mono" />}
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="font-bold text-sm flex items-center gap-1.5"><Mail className="w-4 h-4 text-sky-600" /><span>{t.sendEmail}</span></h2>
        <input type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder={t.emailTarget} className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs" />
        <div className="grid grid-cols-2 gap-2">
          <button onClick={onExportCsv} className="bg-slate-100 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"><Download className="w-3.5 h-3.5" /><span>{t.exportCsv}</span></button>
          <button onClick={onSendEmail} className="bg-blue-600 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"><Mail className="w-3.5 h-3.5" /><span>{t.sendEmail}</span></button>
        </div>
        <button onClick={onClearAll} className="w-full bg-rose-50 text-rose-600 border border-rose-200 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"><Trash2 className="w-3.5 h-3.5" /><span>{t.clearAll}</span></button>
      </div>
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md space-y-2.5">
        <div className="flex items-center gap-3"><SmartStockLogo size={42} /><div><h3 className="font-bold text-sm">{t.appName}</h3><p className="text-[11px] text-slate-300">{t.version}</p></div></div>
        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs"><span className="text-slate-400 flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-400" />{t.aboutTitle}</span><span className="font-bold text-sky-300">{t.copyright}</span></div>
      </div>
    </div>
  );
}

export function MaterialModal({ open, onClose, editingItem, form, setForm, onSave, t }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center p-3">
      <div className="bg-white w-full max-w-md rounded-2xl p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b pb-2"><h3 className="font-bold text-sm">{editingItem ? t.edit : t.addMaterial}</h3><button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button></div>
        <form onSubmit={onSave} className="space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder={t.sku} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="border rounded-lg px-2.5 py-2" />
            <input required placeholder={t.category} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-lg px-2.5 py-2" />
          </div>
          <input required placeholder={t.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-2.5 py-2" />
          <div className="grid grid-cols-3 gap-2">
            <input type="number" required placeholder={t.stock} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="border rounded-lg px-2.5 py-2" />
            <input type="number" required placeholder={t.minStock} value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} className="border rounded-lg px-2.5 py-2" />
            <input required placeholder={t.unit} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="border rounded-lg px-2.5 py-2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" step="0.01" required placeholder={t.price} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border rounded-lg px-2.5 py-2" />
            <input placeholder={t.location} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="border rounded-lg px-2.5 py-2" />
            <input placeholder={t.supplier} value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="border rounded-lg px-2.5 py-2" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-slate-100 py-2.5 rounded-xl font-semibold">{t.cancel}</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-semibold">{t.save}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
