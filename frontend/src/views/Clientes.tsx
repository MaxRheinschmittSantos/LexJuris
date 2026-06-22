import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, X, Building2, User } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const empty = { nome: '', tipo: 'PF', cpf_cnpj: '', email: '', telefone: '', endereco: '', cidade: '', uf: '', observacoes: '' }

export default function Clientes() {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const load = () => fetch(`${API}/api/table/clientes`, { headers: { Authorization: `Bearer ${token()}` } })
    .then(r => r.json()).then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm(empty); setModal(true) }
  const openEdit = (item: any) => { setEditing(item); setForm({ ...item }); setModal(true) }

  const save = async () => {
    if (editing) await fetch(`${API}/api/table/clientes/${editing.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    else await fetch(`${API}/api/table/clientes`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setModal(false); load()
  }

  const remove = async (id: number) => {
    if (!confirm('Excluir cliente?')) return
    await fetch(`${API}/api/table/clientes/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } })
    load()
  }

  const filtered = items.filter(i => i.nome?.toLowerCase().includes(search.toLowerCase()) || i.cpf_cnpj?.includes(search) || i.email?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-500">{items.length} cliente(s)</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors">
          <Plus size={16} />Novo Cliente
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, CPF/CNPJ ou e-mail..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-gray-400 text-sm bg-white rounded-xl border border-gray-100">Nenhum cliente encontrado</div>
        ) : filtered.map((item: any) => (
          <div key={item.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  {item.tipo === 'PJ' ? <Building2 size={14} className="text-emerald-700" /> : <User size={14} className="text-emerald-700" />}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{item.nome}</h3>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${item.tipo === 'PJ' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'}`}>{item.tipo}</span>
                </div>
              </div>
            </div>
            {item.cpf_cnpj && <p className="text-xs text-gray-500 font-mono mb-1">{item.cpf_cnpj}</p>}
            {item.email && <p className="text-xs text-gray-600 truncate mb-1">{item.email}</p>}
            {item.telefone && <p className="text-xs text-gray-600">{item.telefone}</p>}
            {item.cidade && <p className="text-xs text-gray-500 mt-1">{item.cidade}{item.uf ? ` — ${item.uf}` : ''}</p>}
            <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
              <button onClick={() => openEdit(item)} className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-gray-100 rounded"><Edit2 size={14} /></button>
              <button onClick={() => remove(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editing ? 'Editar Cliente' : 'Novo Cliente'}</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome *</label>
                <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                <select value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  <option value="PF">Pessoa Física</option>
                  <option value="PJ">Pessoa Jurídica</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">{form.tipo === 'PJ' ? 'CNPJ' : 'CPF'}</label>
                <input value={form.cpf_cnpj} onChange={e => setForm({ ...form, cpf_cnpj: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">E-mail</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Telefone</label>
                <input value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cidade</label>
                <input value={form.cidade} onChange={e => setForm({ ...form, cidade: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">UF</label>
                <input value={form.uf} onChange={e => setForm({ ...form, uf: e.target.value })} maxLength={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="SP" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Endereço</label>
                <input value={form.endereco} onChange={e => setForm({ ...form, endereco: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
              <button onClick={save} className="px-4 py-2 text-sm bg-emerald-900 text-white rounded-lg hover:bg-emerald-800">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
