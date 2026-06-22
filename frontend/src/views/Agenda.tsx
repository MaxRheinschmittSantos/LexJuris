import { useEffect, useState } from 'react'
import { Plus, Calendar, Clock, X, Edit2, Trash2 } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const STATUS_OPTS = ['AGENDADO', 'CONFIRMADO', 'REALIZADO', 'CANCELADO']
const empty = { titulo: '', tipo: '', processo_numero: '', cliente_nome: '', data: '', hora: '', local: '', status: 'AGENDADO', observacoes: '' }

export default function Agenda() {
  const [items, setItems] = useState<any[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const load = () => fetch(`${API}/api/table/agenda`, { headers: { Authorization: `Bearer ${token()}` } })
    .then(r => r.json()).then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm({ ...empty, data: new Date().toISOString().split('T')[0] }); setModal(true) }
  const openEdit = (item: any) => { setEditing(item); setForm({ ...item }); setModal(true) }

  const save = async () => {
    if (editing) await fetch(`${API}/api/table/agenda/${editing.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    else await fetch(`${API}/api/table/agenda`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setModal(false); load()
  }

  const remove = async (id: number) => {
    if (!confirm('Excluir?')) return
    await fetch(`${API}/api/table/agenda/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } })
    load()
  }

  const today = new Date().toISOString().split('T')[0]
  const upcoming = items.filter(i => i.data >= today).sort((a, b) => a.data.localeCompare(b.data))
  const past = items.filter(i => i.data < today).sort((a, b) => b.data.localeCompare(a.data))
  const sColor: Record<string, string> = {
    AGENDADO: 'bg-blue-100 text-blue-800', CONFIRMADO: 'bg-green-100 text-green-800',
    REALIZADO: 'bg-gray-100 text-gray-600', CANCELADO: 'bg-red-100 text-red-800'
  }

  const Card = ({ item }: { item: any }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{item.titulo}</h3>
          {item.tipo && <p className="text-xs text-emerald-700 mt-0.5">{item.tipo}</p>}
        </div>
        <span className={`ml-2 px-2 py-0.5 text-xs font-medium rounded-full ${sColor[item.status] || 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
      </div>
      <div className="flex items-center gap-3 mt-2">
        <span className="flex items-center gap-1 text-xs text-gray-500"><Calendar size={12} />{item.data ? new Date(item.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</span>
        {item.hora && <span className="flex items-center gap-1 text-xs text-gray-500"><Clock size={12} />{item.hora}</span>}
      </div>
      {item.cliente_nome && <p className="text-xs text-gray-500 mt-1">{item.cliente_nome}</p>}
      {item.local && <p className="text-xs text-gray-400 mt-1 italic truncate">{item.local}</p>}
      <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
        <button onClick={() => openEdit(item)} className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-gray-100 rounded"><Edit2 size={14} /></button>
        <button onClick={() => remove(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
          <p className="text-sm text-gray-500">{upcoming.length} evento(s) próximo(s)</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors">
          <Plus size={16} />Novo Evento
        </button>
      </div>

      {upcoming.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Próximos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcoming.map(i => <Card key={i.id} item={i} />)}
          </div>
        </div>
      )}
      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 mb-3">Histórico</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-70">
            {past.slice(0, 6).map(i => <Card key={i.id} item={i} />)}
          </div>
        </div>
      )}
      {items.length === 0 && <div className="text-center py-16 text-gray-400 text-sm bg-white rounded-xl border border-gray-100">Nenhum evento ainda</div>}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editing ? 'Editar Evento' : 'Novo Evento'}</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Título *</label>
                <input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                <input value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} placeholder="Ex: Audiência" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Número do Processo</label>
                <input value={form.processo_numero} onChange={e => setForm({ ...form, processo_numero: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Data *</label>
                <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Hora</label>
                <input type="time" value={form.hora} onChange={e => setForm({ ...form, hora: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Local</label>
                <input value={form.local} onChange={e => setForm({ ...form, local: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cliente</label>
                <input value={form.cliente_nome} onChange={e => setForm({ ...form, cliente_nome: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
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
