import { useEffect, useState } from 'react'
import { Plus, Building2, X, TrendingUp } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const empty = { nome: '', slug: '', email_admin: '', plano: 'basic' }

export default function SuperAdmin() {
  const [tenants, setTenants] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(empty)

  const load = () => {
    fetch(`${API}/api/superadmin/tenants`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()).then(setTenants).catch(() => {})
    fetch(`${API}/api/superadmin/stats`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()).then(setStats).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.nome || !form.slug || !form.email_admin) return
    await fetch(`${API}/api/superadmin/tenants`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setModal(false); setForm(empty); load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SuperAdmin</h1>
        <p className="text-sm text-gray-500">Gestão de escritórios (tenants)</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3"><div className="p-2 bg-emerald-50 rounded-lg"><Building2 size={18} className="text-emerald-700" /></div><div><p className="text-2xl font-bold text-gray-900">{stats.total_tenants ?? '-'}</p><p className="text-xs text-gray-500">Total de Escritórios</p></div></div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3"><div className="p-2 bg-green-50 rounded-lg"><TrendingUp size={18} className="text-green-600" /></div><div><p className="text-2xl font-bold text-gray-900">{stats.ativos ?? '-'}</p><p className="text-xs text-gray-500">Escritórios Ativos</p></div></div>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-gray-900">Escritórios Cadastrados</h2>
        <button onClick={() => { setForm(empty); setModal(true) }} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800"><Plus size={16} />Novo Escritório</button>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>{['Nome', 'Slug', 'E-mail Admin', 'Plano', 'Status'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tenants.length === 0 ? <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400 text-sm">Nenhum escritório</td></tr>
              : tenants.map((t: any) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center"><Building2 size={14} className="text-emerald-700" /></div><span className="text-sm font-medium text-gray-900">{t.nome}</span></div></td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{t.slug}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{t.email_admin}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 capitalize">{t.plano}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 text-xs font-medium rounded-full ${t.status === 'ativo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{t.status}</span></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Novo Escritório</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Nome do Escritório *</label><input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Slug *</label><input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">E-mail Admin *</label><input type="email" value={form.email_admin} onChange={e => setForm({ ...form, email_admin: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Plano</label>
                <select value={form.plano} onChange={e => setForm({ ...form, plano: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  <option value="basic">Basic</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option>
                </select>
              </div>
              <p className="text-xs text-gray-400">Senha inicial do admin: <strong>admin123</strong></p>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
              <button onClick={save} className="px-4 py-2 text-sm bg-emerald-900 text-white rounded-lg hover:bg-emerald-800">Criar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
