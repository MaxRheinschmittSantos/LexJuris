import { useEffect, useState } from 'react'
import { FileText, Users, Calendar, DollarSign, TrendingUp } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''

export default function Dashboard() {
  const [stats, setStats] = useState<any>({})
  const [recentes, setRecentes] = useState<any[]>([])
  const usuario = (() => { try { return JSON.parse(localStorage.getItem('lexjuris_usuario') || '{}') } catch { return {} } })()

  useEffect(() => {
    fetch(`${API}/api/dashboard`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(d => { setStats(d.stats || {}); setRecentes(d.recentes || []) }).catch(() => {})
  }, [])

  const statusColor: Record<string, string> = {
    ATIVO: 'bg-green-100 text-green-800', ARQUIVADO: 'bg-gray-100 text-gray-600',
    SUSPENSO: 'bg-yellow-100 text-yellow-800', ENCERRADO: 'bg-blue-100 text-blue-800',
  }

  const cards = [
    { label: 'Total de Processos', value: stats.total_processos ?? '-', icon: FileText, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Processos Ativos', value: stats.processos_ativos ?? '-', icon: TrendingUp, color: 'bg-blue-50 text-blue-600' },
    { label: 'Clientes', value: stats.total_clientes ?? '-', icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Agenda Hoje', value: stats.agenda_hoje ?? '-', icon: Calendar, color: 'bg-orange-50 text-orange-600' },
    { label: 'Receita Total', value: stats.receita_total ? `R$ ${parseFloat(stats.receita_total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00', icon: DollarSign, color: 'bg-green-50 text-green-600' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Bem-vindo, {usuario.nome || 'Usuário'}{usuario.escritorio_nome ? ` — ${usuario.escritorio_nome}` : ''}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className={`inline-flex p-2 rounded-lg mb-3 ${c.color}`}><c.icon size={18} /></div>
            <p className="text-xl font-bold text-gray-900">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Processos Recentes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Número', 'Título', 'Cliente', 'Tipo', 'Status', 'Fase'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentes.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">Nenhum processo ainda</td></tr>
              ) : recentes.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono text-gray-600">{p.numero || `#${p.id}`}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 max-w-[200px] truncate">{p.titulo}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.cliente_nome || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.tipo || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColor[p.status] || 'bg-gray-100 text-gray-600'}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.fase || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
