import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Package, ArrowDownToLine, ArrowUpFromLine, ClipboardCheck, Search, Plus, Camera, Cloud, Mail, Download, Globe, AlertTriangle, CheckCircle2, Trash2, Edit3, BarChart3, Settings, QrCode, X } from 'lucide-react';
import { SmartStockLogo, T } from './data';
import { SettingsPanel, MaterialModal } from './Panels';

const readFilesAsDataUrls = (files) => Promise.all(Array.from(files).map((f) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); })));

export default function App() {
  const [lang, setLang] = useState('zh'); const t = T[lang]; const [tab, setTab] = useState('dash');
  const [materials, setMaterials] = useState(() => JSON.parse(localStorage.getItem('ss_mats_v2') || '[]'));
  const [logs, setLogs] = useState(() => JSON.parse(localStorage.getItem('ss_logs_v2') || '[]'));
  useEffect(() => { try { localStorage.setItem('ss_mats_v2', JSON.stringify(materials)); } catch {} }, [materials]);
  useEffect(() => { try { localStorage.setItem('ss_logs_v2', JSON.stringify(logs)); } catch {} }, [logs]);
  const [toast, setToast] = useState(''); const [search, setSearch] = useState(''); const [catFilter, setCatFilter] = useState('ALL'); const [onlyLow, setOnlyLow] = useState(false);
  const [modalOpen, setModalOpen] = useState(false); const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({ sku: '', name: '', category: '五金件', unit: '个', stock: 0, minStock: 10, price: 0, location: '', supplier: '' });
  const [opMode, setOpMode] = useState('IN'); const [opSku, setOpSku] = useState(''); const [opName, setOpName] = useState(''); const [opQty, setOpQty] = useState(1); const [opNote, setOpNote] = useState(''); const [opPhotos, setOpPhotos] = useState([]);
  const [enabledClouds, setEnabledClouds] = useState({ aliyun: true, baidu: true, gdrive: false, onedrive: false, dropbox: false, webdav: true });
  const [webdavUrl, setWebdavUrl] = useState('https://dav.example.com/dav/SmartStock/'); const [recipientEmail, setRecipientEmail] = useState('warehouse@company.com');
  const fileRef = useRef(null); const opFileRef = useRef(null); const [photoId, setPhotoId] = useState(null);
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const stats = useMemo(() => ({ totalValue: materials.reduce((s, m) => s + m.stock * m.price, 0), totalSku: materials.length, lowItems: materials.filter((m) => m.stock <= m.minStock), todayIn: logs.filter((l) => l.type === 'IN').reduce((s, l) => s + l.qty, 0), todayOut: logs.filter((l) => l.type === 'OUT').reduce((s, l) => s + l.qty, 0) }), [materials, logs]);
  const categories = useMemo(() => ['ALL', ...new Set(materials.map((m) => m.category))], [materials]);
  const filtered = useMemo(() => materials.filter((m) => (m.name.toLowerCase().includes(search.toLowerCase()) || m.sku.toLowerCase().includes(search.toLowerCase()) || m.location.toLowerCase().includes(search.toLowerCase())) && (catFilter === 'ALL' || m.category === catFilter) && (!onlyLow || m.stock <= m.minStock)), [materials, search, catFilter, onlyLow]);
  const matchedMat = useMemo(() => materials.find((m) => m.sku.trim().toLowerCase() === opSku.trim().toLowerCase()), [materials, opSku]);
  const handleSaveMat = (e) => { e.preventDefault(); if (!form.name.trim()) return; const item = { ...form, stock: Number(form.stock), minStock: Number(form.minStock), price: Number(form.price) }; if (editingItem) setMaterials((p) => p.map((m) => (m.id === editingItem.id ? { ...m, ...item } : m))); else setMaterials((p) => [{ ...item, id: Date.now().toString(), photos: [], cloudStatus: 'pending' }, ...p]); setModalOpen(false); showToast(t.opSuccess); };
  const handleMatPhotos = async (e) => { if (!e.target.files?.length || !photoId) return; const urls = await readFilesAsDataUrls(e.target.files); setMaterials((p) => p.map((m) => (m.id === photoId ? { ...m, photos: [...(m.photos || []), ...urls], cloudStatus: 'synced' } : m))); showToast(t.syncSuccess); e.target.value = ''; };
  const handleOpPhotos = async (e) => { if (!e.target.files?.length) return; const urls = await readFilesAsDataUrls(e.target.files); setOpPhotos((p) => [...p, ...urls]); e.target.value = ''; };
  const handleOp = (e) => {
    e.preventDefault(); const skuCode = opSku.trim() || `MAT-${Date.now().toString().slice(-4)}`; const q = Number(opQty);
    let target = matchedMat; let newStock = q; let delta = q;
    if (target) {
      newStock = opMode === 'IN' ? target.stock + q : opMode === 'OUT' ? Math.max(0, target.stock - q) : q;
      delta = opMode === 'ADJ' ? q - target.stock : q;
      setMaterials((p) => p.map((m) => (m.id === target.id ? { ...m, stock: newStock, photos: [...(m.photos || []), ...opPhotos] } : m)));
    } else {
      newStock = opMode === 'OUT' ? 0 : q;
      target = { id: Date.now().toString(), sku: skuCode, name: opName.trim() || skuCode, category: '通用物料', unit: '个', stock: newStock, minStock: 10, price: 0, location: '默认库位', supplier: '-', photos: opPhotos, cloudStatus: 'pending' };
      setMaterials((p) => [target, ...p]);
    }
    setLogs((p) => [{ id: 'L' + Date.now(), time: new Date().toISOString().slice(0, 16).replace('T', ' '), type: opMode, subType: t[opMode === 'IN' ? 'inbound' : opMode === 'OUT' ? 'outbound' : 'stocktake'], sku: target.sku, name: target.name, qty: delta, afterStock: newStock, note: opNote || '-', photos: opPhotos }, ...p]);
    setOpSku(''); setOpName(''); setOpNote(''); setOpPhotos([]); showToast(t.opSuccess);
  };
  const exportCsv = () => { const rows = materials.map((m) => [m.sku, `"${m.name}"`, m.category, m.stock, m.unit, m.minStock, m.price, (m.stock * m.price).toFixed(2), m.location].join(',')); const blob = new Blob(['\uFEFFSKU,名称,分类,库存,单位,安全线,单价,总值,库位\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'SmartStock_Report.csv'; a.click(); showToast(t.exportSuccess); };
  const sendEmail = () => { const body = materials.map((m) => `${m.sku} | ${m.name} | ${m.stock}${m.unit} | ¥${(m.stock * m.price).toFixed(2)}`).join('\n') + '\n\nDesign by Desen Gao'; window.location.href = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(body)}`; };
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const stats = useMemo(() => ({ totalValue: materials.reduce((s, m) => s + m.stock * m.price, 0), totalSku: materials.length, lowItems: materials.filter((m) => m.stock <= m.minStock), todayIn: logs.filter((l) => l.type === 'IN').reduce((s, l) => s + l.qty, 0), todayOut: logs.filter((l) => l.type === 'OUT').reduce((s, l) => s + l.qty, 0) }), [materials, logs]);
  const categories = useMemo(() => ['ALL', ...new Set(materials.map((m) => m.category))], [materials]);
  const filtered = useMemo(() => materials.filter((m) => (m.name.toLowerCase().includes(search.toLowerCase()) || m.sku.toLowerCase().includes(search.toLowerCase()) || m.location.toLowerCase().includes(search.toLowerCase())) && (catFilter === 'ALL' || m.category === catFilter) && (!onlyLow || m.stock <= m.minStock)), [materials, search, catFilter, onlyLow]);
  const matchedMat = useMemo(() => materials.find((m) => m.sku.trim().toLowerCase() === opSku.trim().toLowerCase()), [materials, opSku]);
  const handleSaveMat = (e) => { e.preventDefault(); if (!form.name.trim()) return; const item = { ...form, stock: Number(form.stock), minStock: Number(form.minStock), price: Number(form.price) }; if (editingItem) setMaterials((p) => p.map((m) => (m.id === editingItem.id ? { ...m, ...item } : m))); else setMaterials((p) => [{ ...item, id: Date.now().toString(), photos: [], cloudStatus: 'pending' }, ...p]); setModalOpen(false); showToast(t.opSuccess); };
  const handleMatPhotos = async (e) => { if (!e.target.files?.length || !photoId) return; const urls = await readFilesAsDataUrls(e.target.files); setMaterials((p) => p.map((m) => (m.id === photoId ? { ...m, photos: [...(m.photos || []), ...urls], cloudStatus: 'synced' } : m))); showToast(t.syncSuccess); e.target.value = ''; };
  const handleOpPhotos = async (e) => { if (!e.target.files?.length) return; const urls = await readFilesAsDataUrls(e.target.files); setOpPhotos((p) => [...p, ...urls]); e.target.value = ''; };
  const handleOp = (e) => {
    e.preventDefault(); const skuCode = opSku.trim() || `MAT-${Date.now().toString().slice(-4)}`; const q = Number(opQty);
    let target = matchedMat; let newStock = q; let delta = q;
    if (target) {
      newStock = opMode === 'IN' ? target.stock + q : opMode === 'OUT' ? Math.max(0, target.stock - q) : q;
      delta = opMode === 'ADJ' ? q - target.stock : q;
      setMaterials((p) => p.map((m) => (m.id === target.id ? { ...m, stock: newStock, photos: [...(m.photos || []), ...opPhotos] } : m)));
    } else {
      newStock = opMode === 'OUT' ? 0 : q;
      target = { id: Date.now().toString(), sku: skuCode, name: opName.trim() || skuCode, category: '通用物料', unit: '个', stock: newStock, minStock: 10, price: 0, location: '默认库位', supplier: '-', photos: opPhotos, cloudStatus: 'pending' };
      setMaterials((p) => [target, ...p]);
    }
    setLogs((p) => [{ id: 'L' + Date.now(), time: new Date().toISOString().slice(0, 16).replace('T', ' '), type: opMode, subType: t[opMode === 'IN' ? 'inbound' : opMode === 'OUT' ? 'outbound' : 'stocktake'], sku: target.sku, name: target.name, qty: delta, afterStock: newStock, note: opNote || '-', photos: opPhotos }, ...p]);
    setOpSku(''); setOpName(''); setOpNote(''); setOpPhotos([]); showToast(t.opSuccess);
  };
  const exportCsv = () => { const rows = materials.map((m) => [m.sku, `"${m.name}"`, m.category, m.stock, m.unit, m.minStock, m.price, (m.stock * m.price).toFixed(2), m.location].join(',')); const blob = new Blob(['\uFEFFSKU,名称,分类,库存,单位,安全线,单价,总值,库位\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'SmartStock_Report.csv'; a.click(); showToast(t.exportSuccess); };
  const sendEmail = () => { const body = materials.map((m) => `${m.sku} | ${m.name} | ${m.stock}${m.unit} | ¥${(m.stock * m.price).toFixed(2)}`).join('\n') + '\n\nDesign by Desen Gao'; window.location.href = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(body)}`; };
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-24 max-w-md mx-auto shadow-xl relative">
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleMatPhotos} />
      <input ref={opFileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleOpPhotos} />
      <header className="sticky top-0 z-30 bg-gradient-to-r from-blue-700 to-sky-600 text-white px-4 py-3 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2.5"><SmartStockLogo size={34} /><div><h1 className="font-bold text-sm">{t.appName}</h1><p className="text-[10px] text-blue-100">{t.subtitle}</p></div></div>
        <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className="flex items-center gap-1 bg-white/15 px-2.5 py-1 rounded-full text-xs"><Globe className="w-3.5 h-3.5" /><span>{lang === 'zh' ? 'EN' : '中文'}</span></button>
      </header>
      {toast && <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs px-4 py-2 rounded-full flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /><span>{toast}</span></div>}
      <main className="p-3.5 space-y-3.5">
        {tab === 'dash' && (<>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white p-3.5 rounded-2xl shadow-sm"><p className="text-xs text-slate-500">{t.totalValue}</p><p className="text-lg font-bold text-blue-700 mt-1">¥{stats.totalValue.toFixed(2)}</p></div>
            <div className="bg-white p-3.5 rounded-2xl shadow-sm"><p className="text-xs text-slate-500">{t.lowStockAlert}</p><p className="text-lg font-bold text-rose-600 mt-1">{stats.lowItems.length} / {stats.totalSku}</p></div>
            <div className="bg-white p-3 rounded-2xl shadow-sm flex justify-between items-center"><div><p className="text-[11px] text-slate-500">{t.todayIn}</p><p className="font-bold text-emerald-600">+{stats.todayIn}</p></div><ArrowDownToLine className="w-5 h-5 text-emerald-500" /></div>
            <div className="bg-white p-3 rounded-2xl shadow-sm flex justify-between items-center"><div><p className="text-[11px] text-slate-500">{t.todayOut}</p><p className="font-bold text-amber-600">-{stats.todayOut}</p></div><ArrowUpFromLine className="w-5 h-5 text-amber-500" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={exportCsv} className="bg-white border p-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold"><Download className="w-4 h-4 text-blue-600" /><span>{t.exportCsv}</span></button>
            <button onClick={sendEmail} className="bg-white border p-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold"><Mail className="w-4 h-4 text-sky-600" /><span>{t.sendEmail}</span></button>
          </div>
          <div className="bg-white rounded-2xl p-3.5 shadow-sm space-y-2"><h2 className="font-bold text-sm flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-rose-500" /><span>{t.lowStockList}</span></h2>{stats.lowItems.length === 0 ? <p className="text-xs text-slate-400 text-center py-3">{t.noData}</p> : stats.lowItems.map((m) => (<div key={m.id} className="flex justify-between bg-rose-50/70 p-2.5 rounded-xl text-xs"><div><p className="font-bold">{m.name}</p><p className="text-[11px] text-slate-500">{m.sku} · {m.location}</p></div><div className="text-right font-bold text-rose-600">{m.stock} {m.unit}</div></div>))}</div>
        </>)}
        {tab === 'items' && (<>
          <div className="flex gap-2">
            <div className="relative flex-1"><Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.searchPlaceholder} className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-xs" /></div>
            <button onClick={() => materials[0] && setSearch(materials[0].sku)} className="bg-white border px-2.5 rounded-xl"><QrCode className="w-4 h-4" /></button>
            <button onClick={() => { setEditingItem(null); setForm({ sku: `MAT-${1001 + materials.length}`, name: '', category: '五金件', unit: '个', stock: 0, minStock: 10, price: 0, location: 'A-01', supplier: '' }); setModalOpen(true); }} className="bg-blue-600 text-white px-3 rounded-xl flex items-center gap-1 text-xs font-semibold"><Plus className="w-4 h-4" /><span>{t.addMaterial}</span></button>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button onClick={() => setOnlyLow(!onlyLow)} className={`px-2.5 py-1 rounded-full text-[11px] border ${onlyLow ? 'bg-rose-600 text-white' : 'bg-white'}`}>{t.lowStockOnly}</button>
            {categories.map((c) => <button key={c} onClick={() => setCatFilter(c)} className={`px-2.5 py-1 rounded-full text-[11px] border ${catFilter === c ? 'bg-blue-600 text-white' : 'bg-white'}`}>{c === 'ALL' ? t.allCategories : c}</button>)}
          </div>
          <div className="space-y-2.5">{filtered.length === 0 ? <p className="text-xs text-slate-400 text-center py-8">{t.noData}</p> : filtered.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl p-3.5 shadow-sm space-y-2">
              <div className="flex justify-between items-start"><div><span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-mono">{m.sku}</span> <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{m.category}</span><h3 className="font-bold text-sm mt-1">{m.name}</h3><p className="text-[11px] text-slate-500">{t.location}: {m.location} · {m.supplier}</p></div><div className="text-right"><span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${m.stock <= m.minStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{m.stock} {m.unit}</span><p className="text-[11px] text-slate-500 mt-1">¥{m.price}</p></div></div>
              {m.photos?.length > 0 && <div className="flex gap-1.5 overflow-x-auto pt-1">{m.photos.map((s, i) => <img key={i} src={s} alt="" className="w-12 h-12 rounded-lg object-cover border shrink-0" />)}</div>}
              <div className="pt-2 border-t flex justify-between items-center text-xs"><button onClick={() => { setPhotoId(m.id); fileRef.current?.click(); }} className="flex items-center gap-1 text-blue-600 font-medium"><Camera className="w-3.5 h-3.5" /><span>{t.uploadPhoto} ({m.photos?.length || 0})</span></button><div className="flex items-center gap-2.5"><span className={`text-[10px] flex items-center gap-0.5 ${m.cloudStatus === 'synced' ? 'text-emerald-600' : 'text-amber-500'}`}><Cloud className="w-3 h-3" />{t[m.cloudStatus]}</span><button onClick={() => { setEditingItem(m); setForm({ ...m }); setModalOpen(true); }}><Edit3 className="w-3.5 h-3.5 text-slate-500" /></button><button onClick={() => setMaterials((p) => p.filter((x) => x.id !== m.id))}><Trash2 className="w-3.5 h-3.5 text-rose-500" /></button></div></div>
            </div>
          ))}</div>
        </>)}
        {tab === 'ops' && (<div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">{[{ id: 'IN', l: t.inbound }, { id: 'OUT', l: t.outbound }, { id: 'ADJ', l: t.stocktake }].map((m) => (<button key={m.id} type="button" onClick={() => setOpMode(m.id)} className={`py-2 rounded-lg text-xs font-bold ${opMode === m.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>{m.l}</button>))}</div>
          <form onSubmit={handleOp} className="space-y-3 text-xs">
            <div>
              <input required list="sku-list" value={opSku} onChange={(e) => setOpSku(e.target.value)} placeholder={t.sku} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-mono" />
              <datalist id="sku-list">{materials.map((m) => <option key={m.id} value={m.sku}>{m.name} (库存:{m.stock})</option>)}</datalist>
              {matchedMat ? <p className="text-[11px] text-emerald-600 mt-1">已匹配：{matchedMat.name}（当前库存：{matchedMat.stock}{matchedMat.unit}）</p> : opSku.trim() && <input value={opName} onChange={(e) => setOpName(e.target.value)} placeholder={t.name + '（新物料自动建档）'} className="w-full bg-blue-50/50 border border-blue-200 rounded-xl px-3 py-2 mt-2" />}
            </div>
            <input type="number" min="0" required value={opQty} onChange={(e) => setOpQty(e.target.value)} placeholder={t.qty} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-sm font-bold" />
            <input value={opNote} onChange={(e) => setOpNote(e.target.value)} placeholder={t.operator} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5" />
            <div className="space-y-2">
              <button type="button" onClick={() => opFileRef.current?.click()} className="w-full border border-dashed border-blue-300 bg-blue-50/50 text-blue-600 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-1.5"><Camera className="w-4 h-4" /><span>{t.addPhotos} ({opPhotos.length})</span></button>
              {opPhotos.length > 0 && <div className="flex gap-2 overflow-x-auto pb-1">{opPhotos.map((src, i) => (<div key={i} className="relative shrink-0"><img src={src} alt="" className="w-14 h-14 rounded-lg object-cover border" /><button type="button" onClick={() => setOpPhotos((p) => p.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5"><X className="w-3 h-3" /></button></div>))}</div>}
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl">{t.submitOp}</button>
          </form>
        </div>)}
        {tab === 'records' && (<div className="space-y-2">{logs.length === 0 ? <p className="text-xs text-slate-400 text-center py-8">{t.noData}</p> : logs.map((l) => (
          <div key={l.id} className="bg-white p-3.5 rounded-2xl shadow-sm space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <div><span className="font-bold text-blue-600">{l.subType}</span> <span className="text-slate-400">{l.time}</span><p className="font-bold mt-1">{l.name}</p><p className="text-[11px] text-slate-500">{l.sku} · {l.note}</p></div>
              <div className="flex items-center gap-3"><div className="text-right font-bold"><p className={l.type === 'OUT' ? 'text-amber-600' : 'text-emerald-600'}>{l.type === 'OUT' ? `-${l.qty}` : `+${l.qty}`}</p><p className="text-[10px] text-slate-400">结余:{l.afterStock}</p></div><button onClick={() => setLogs((p) => p.filter((x) => x.id !== l.id))} className="p-1.5 text-rose-500 bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button></div>
            </div>
            {l.photos?.length > 0 && <div className="flex gap-1.5 overflow-x-auto pt-1 border-t">{l.photos.map((s, i) => <img key={i} src={s} alt="" className="w-11 h-11 rounded-lg object-cover border shrink-0" />)}</div>}
          </div>
        ))}</div>)}
        {tab === 'settings' && (<SettingsPanel t={t} enabledClouds={enabledClouds} setEnabledClouds={setEnabledClouds} webdavUrl={webdavUrl} setWebdavUrl={setWebdavUrl} recipientEmail={recipientEmail} setRecipientEmail={setRecipientEmail} onSyncAll={() => { setMaterials((p) => p.map((m) => ({ ...m, cloudStatus: 'synced' }))); showToast(t.syncSuccess); }} onExportCsv={exportCsv} onSendEmail={sendEmail} onClearAll={() => { setMaterials([]); setLogs([]); localStorage.clear(); showToast(t.cleared); }} />)}
      </main>
      <MaterialModal open={modalOpen} onClose={() => setModalOpen(false)} editingItem={editingItem} form={form} setForm={setForm} onSave={handleSaveMat} t={t} />
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t px-2 py-1.5 flex justify-around z-30">
        {[{ id: 'dash', i: BarChart3, l: t.navDash }, { id: 'items', i: Package, l: t.navItems }, { id: 'ops', i: ArrowDownToLine, l: t.navOps }, { id: 'records', i: ClipboardCheck, l: t.navRecords }, { id: 'settings', i: Settings, l: t.navSettings }].map((n) => { const Icon = n.i; return <button key={n.id} onClick={() => setTab(n.id)} className={`flex flex-col items-center py-1 px-2.5 rounded-xl ${tab === n.id ? 'text-blue-600 bg-blue-50 font-bold' : 'text-slate-400'}`}><Icon className="w-5 h-5" /><span className="text-[10px] mt-0.5">{n.l}</span></button>; })}
      </nav>
    </div>
  );
}
        {tab === 'settings' && (<SettingsPanel t={t} enabledClouds={enabledClouds} setEnabledClouds={setEnabledClouds} webdavUrl={webdavUrl} setWebdavUrl={setWebdavUrl} recipientEmail={recipientEmail} setRecipientEmail={setRecipientEmail} onSyncAll={() => { setMaterials((p) => p.map((m) => ({ ...m, cloudStatus: 'synced' }))); showToast(t.syncSuccess); }} onExportCsv={exportCsv} onSendEmail={sendEmail} onClearAll={() => { setMaterials([]); setLogs([]); localStorage.clear(); showToast(t.cleared); }} />)}
      </main>
      <MaterialModal open={modalOpen} onClose={() => setModalOpen(false)} editingItem={editingItem} form={form} setForm={setForm} onSave={handleSaveMat} t={t} />
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t px-2 py-1.5 flex justify-around z-30">
        {[{ id: 'dash', i: BarChart3, l: t.navDash }, { id: 'items', i: Package, l: t.navItems }, { id: 'ops', i: ArrowDownToLine, l: t.navOps }, { id: 'records', i: ClipboardCheck, l: t.navRecords }, { id: 'settings', i: Settings, l: t.navSettings }].map((n) => { const Icon = n.i; return <button key={n.id} onClick={() => setTab(n.id)} className={`flex flex-col items-center py-1 px-2.5 rounded-xl ${tab === n.id ? 'text-blue-600 bg-blue-50 font-bold' : 'text-slate-400'}`}><Icon className="w-5 h-5" /><span className="text-[10px] mt-0.5">{n.l}</span></button>; })}
      </nav>
    </div>
  );
}
