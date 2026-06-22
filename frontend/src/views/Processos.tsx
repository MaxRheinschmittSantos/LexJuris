import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const STATUS_OPTS = ['ATIVO', 'SUSPENSO', 'ARQUIVADO', 'ENCERRADO']
const FASE_OPTS = ['INICIAL', 'INSTRUÇÃO', 'JULGAMENTO', 'RECURSAL', 'EXECUÇÃO', 'ENCERRADO']
const statusColor: Record<string, string> = {
  ATIVO: 'bg-green-100 text-green-800', SUSPENSO: 'bg-yellow-100 text-yellow-800',
  ARQUIVADO: 'bg-gray-100 text-gray-600', ENCERRADO: 'bg-blue-100 text-blue-800',
}
const empty = { numero: '', titulo: '', cliente_nome: '', tipo: '', vara: '', comarca: '', fase: 'INICIAL', status: 'ATIVO', responsavel: '', valor_causa: '', data_distribuicao: '', descricao: '' }

export default function Processos() {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const load = () => fetch(`${API}/api/table/processos`, { headers: { Authorization: `Bearer ${token()}` } })
    .then(r => r.json()).then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm(empty); setModal(true) }
  const openEdit = (item: any) => { setEditing(item); setForm({ ...item, valor_causa: item.valor_causa || '' }); setModal(true) }

  const save = async () => {
    const payload = { ...form, valor_causa: form.valor_causa ? parseFloat(form.valor_causa) : 0 }
    if (editing) await fetch(`${API}/api/table/processos/${editing.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    else await fetch(`${API}/api/table/processos`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    setModal(false); load()
  }

  const remove = async (id: number) => {
    if (!confirm('Excluir processo?')) return
    await fetch(`${API}/api/table/processos/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } })
    load()
  }

  const filtered = items.filter(i => i.titulo?.toLowerCase().includes(search.toLowerCase()) || i.numero?.toLowerCase().includes(search.toLowerCase()) || i.cliente_nome?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Processos</h1>
          <p className="text-sm text-gray-500">{items.length} processo(s)</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors">
          <Plus size={16} />Novo Processo
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por título, número ou cliente..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>{['Número', 'Título', 'Cliente', 'Tipo', 'Vara/Comarca', 'Fase', 'Status', 'Ações'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400 text-sm">Nenhum processo encontrado</td></tr>
            ) : filtered.map((item: any) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.numero || `#${item.id}`}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900 max-w-[160px] truncate">{item.titulo}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.cliente_nome || '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.tipo || '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-500 max-w-[150px] truncate">{item.vara ? `${item.vara}${item.comarca ? ` — ${item.comarca}` : ''}` : '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.fase || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColor[item.status] || 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(item)} className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-gray-100 rounded"><Edit2 size={14} /></button>
                    <button onClick={() => remove(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editing ? 'Editar Processo' : 'Novo Processo'}</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'numero', label: 'Número do Processo', placeholder: '0000000-00.0000.0.00.0000' },
                { key: 'cliente_nome', label: 'Cliente', placeholder: 'Nome do cliente' },
                { key: 'responsavel', label: 'Advogado Responsável', placeholder: 'Nome' },
                { key: 'tipo', label: 'Tipo de Ação', placeholder: 'Ex: Trabalhista' },
                { key: 'vara', label: 'Vara', placeholder: 'Ex: 1ª Vara Cível' },
                { key: 'comarca', label: 'Comarca', placeholder: 'Ex: São Paulo' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Título *</label>
                <input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Fase</label>
                <select value={form.fase} onChange={e => setForm({ ...form, fase: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  {FASE_OPTS.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Valor da Causa (R$)</label>
                <input type="number" step="0.01" value={form.valor_causa} onChange={e => setForm({ ...form, valor_causa: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Data de Distribuição</label>
                <input type="date" value={form.data_distribuicao} onChange={e => setForm({ ...form, data_distribuicao: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                <textarea value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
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
