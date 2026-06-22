import { useEffect, useState } from 'react'
import { Plus, X, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const empty = { descricao: '', tipo: 'RECEITA', categoria: '', valor: '', data: new Date().toISOString().split('T')[0], status: 'PENDENTE', cliente_nome: '', processo_numero: '' }

export default function Financeiro() {
  const [items, setItems] = useState<any[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const load = () => fetch(`${API}/api/table/financeiro`, { headers: { Authorization: `Bearer ${token()}` } })
    .then(r => r.json()).then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const save = async () => {
    const payload = { ...form, valor: parseFloat(form.valor) || 0 }
    if (editing) await fetch(`${API}/api/table/financeiro/${editing.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    else await fetch(`${API}/api/table/financeiro`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    setModal(false); load()
  }

  const remove = async (id: number) => {
    if (!confirm('Excluir lançamento?')) return
    await fetch(`${API}/api/table/financeiro/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } })
    load()
  }

  const totalReceita = items.filter(i => i.tipo === 'RECEITA' && i.status === 'RECEBIDO').reduce((s, i) => s + parseFloat(i.valor || 0), 0)
  const totalDespesa = items.filter(i => i.tipo === 'DESPESA' && i.status === 'PAGO').reduce((s, i) => s + parseFloat(i.valor || 0), 0)
  const pendentes = items.filter(i => i.status === 'PENDENTE').reduce((s, i) => s + parseFloat(i.valor || 0), 0)

  const fmt = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

  const statusColor: Record<string, string> = {
    PENDENTE: 'bg-yellow-100 text-yellow-800', RECEBIDO: 'bg-green-100 text-green-800',
    PAGO: 'bg-blue-100 text-blue-800', CANCELADO: 'bg-red-100 text-red-800',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financeiro</h1>
          <p className="text-sm text-gray-500">{items.length} lançamento(s)</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(empty); setModal(true) }} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors">
          <Plus size={16} />Novo Lançamento
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><TrendingUp size={18} className="text-green-600" /><span className="text-sm text-gray-600">Receitas</span></div>
          <p className="text-xl font-bold text-green-600">{fmt(totalReceita)}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><TrendingDown size={18} className="text-red-600" /><span className="text-sm text-gray-600">Despesas</span></div>
          <p className="text-xl font-bold text-red-600">{fmt(totalDespesa)}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><DollarSign size={18} className="text-yellow-600" /><span className="text-sm text-gray-600">Pendentes</span></div>
          <p className="text-xl font-bold text-yellow-600">{fmt(pendentes)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>{['Descrição', 'Tipo', 'Categoria', 'Valor', 'Data', 'Status', 'Ações'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">Nenhum lançamento</td></tr>
            ) : items.map((item: any) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-900">{item.descricao}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${item.tipo === 'RECEITA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{item.tipo}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.categoria || '-'}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{fmt(parseFloat(item.valor || 0))}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.data ? new Date(item.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColor[item.status] || 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditing(item); setForm({ ...item, valor: item.valor || '' }); setModal(true) }} className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-gray-100 rounded"><Plus size={14} className="rotate-45" /></button>
                    <button onClick={() => remove(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><X size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editing ? 'Editar Lançamento' : 'Novo Lançamento'}</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição *</label>
                <input value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                <select value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  <option value="RECEITA">Receita</option><option value="DESPESA">Despesa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Categoria</label>
                <input value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="Ex: Honorários" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Valor (R$)</label>
                <input type="number" step="0.01" value={form.valor} onChange={e => setForm({ ...form, valor: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Data</label>
                <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  <option>PENDENTE</option><option>RECEBIDO</option><option>PAGO</option><option>CANCELADO</option>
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
