import { useEffect, useState } from 'react'
import { Plus, X, Edit2, Trash2, UserCog } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const empty = { nome: '', email: '', senha: '', perfil: 'usuario', oab: '', cargo: '' }

export default function Equipe() {
  const [items, setItems] = useState<any[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const load = () => fetch(`${API}/api/usuarios`, { headers: { Authorization: `Bearer ${token()}` } })
    .then(r => r.json()).then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const save = async () => {
    if (editing) {
      await fetch(`${API}/api/usuarios/${editing.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: form.nome, perfil: form.perfil, oab: form.oab, cargo: form.cargo, ativo: true }) })
    } else {
      await fetch(`${API}/api/usuarios`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    }
    setModal(false); load()
  }

  const remove = async (id: number) => {
    if (!confirm('Excluir usuário?')) return
    await fetch(`${API}/api/usuarios/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } })
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipe</h1>
          <p className="text-sm text-gray-500">{items.length} membro(s)</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(empty); setModal(true) }} className="flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors">
          <Plus size={16} />Novo Membro
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>{['Nome', 'E-mail', 'OAB', 'Cargo', 'Perfil', 'Status', 'Ações'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">Nenhum membro</td></tr>
            ) : items.map((item: any) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><UserCog size={14} className="text-emerald-700" /></div>
                    <span className="text-sm font-medium text-gray-900">{item.nome}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.email}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.oab || '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.cargo || '-'}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 text-xs font-medium rounded-full ${item.perfil === 'admin' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>{item.perfil}</span></td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 text-xs font-medium rounded-full ${item.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{item.ativo ? 'Ativo' : 'Inativo'}</span></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditing(item); setForm({ nome: item.nome, perfil: item.perfil, oab: item.oab || '', cargo: item.cargo || '', email: item.email, senha: '' }); setModal(true) }} className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-gray-100 rounded"><Edit2 size={14} /></button>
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
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editing ? 'Editar Membro' : 'Novo Membro'}</h2>
              <button onClick={() => setModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Nome *</label><input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              {!editing && (<>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">E-mail *</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Senha *</label><input type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              </>)}
              <div><label className="block text-xs font-medium text-gray-600 mb-1">OAB</label><input value={form.oab} onChange={e => setForm({ ...form, oab: e.target.value })} placeholder="Ex: SP 123456" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Cargo</label><input value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="Ex: Advogado Sênior" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Perfil</label>
                <select value={form.perfil} onChange={e => setForm({ ...form, perfil: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700">
                  <option value="usuario">Usuário</option><option value="admin">Admin</option>
                </select>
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
