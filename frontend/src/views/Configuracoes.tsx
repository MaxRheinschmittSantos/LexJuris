import { useEffect, useState } from 'react'
import { Save, Settings } from 'lucide-react'
import { API } from '../components/Layout'

const token = () => localStorage.getItem('lexjuris_token') || ''
const CONFIGS = [
  { chave: 'nome_escritorio', label: 'Nome do Escritório', placeholder: 'Ex: Silva & Associados Advogados' },
  { chave: 'responsavel', label: 'Sócio Responsável', placeholder: 'Nome completo' },
  { chave: 'oab_escritorio', label: 'OAB do Escritório', placeholder: 'Ex: SP 000/OAB' },
  { chave: 'cnpj', label: 'CNPJ', placeholder: '00.000.000/0000-00' },
  { chave: 'endereco', label: 'Endereço', placeholder: 'Rua, número, sala, bairro — Cidade/UF' },
  { chave: 'telefone', label: 'Telefone', placeholder: '(00) 0000-0000' },
  { chave: 'email_contato', label: 'E-mail', placeholder: 'contato@escritorio.com.br' },
]

export default function Configuracoes() {
  const [configs, setConfigs] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch(`${API}/api/table/configuracoes`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then((rows: any[]) => {
        const map: Record<string, string> = {}
        rows.forEach(r => { map[r.chave] = r.valor })
        setConfigs(map)
      }).catch(() => {})
  }, [])

  const save = async () => {
    for (const [chave, valor] of Object.entries(configs)) {
      await fetch(`${API}/api/table/configuracoes`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ chave, valor })
      }).catch(() => {})
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-emerald-100 rounded-lg"><Settings size={20} className="text-emerald-900" /></div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
          <p className="text-sm text-gray-500">Dados do escritório</p>
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm space-y-4">
        {CONFIGS.map(({ chave, label, placeholder }) => (
          <div key={chave}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input value={configs[chave] || ''} onChange={e => setConfigs({ ...configs, [chave]: e.target.value })} placeholder={placeholder} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent" />
          </div>
        ))}
        <div className="pt-2">
          <button onClick={save} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${saved ? 'bg-green-600 text-white' : 'bg-emerald-900 text-white hover:bg-emerald-800'}`}>
            <Save size={16} />{saved ? 'Salvo!' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}
