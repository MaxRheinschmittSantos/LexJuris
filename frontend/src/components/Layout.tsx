import { ReactNode, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, Users, Calendar, DollarSign, UserCog, Settings, LogOut, Menu, Scale } from 'lucide-react'

const API = 'https://api-lexjuris.publicash.com.br'
export { API }

interface Props { children: ReactNode; onLogout: () => void }

export default function Layout({ children, onLogout }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const loc = useLocation()
  const usuario = (() => { try { return JSON.parse(localStorage.getItem('lexjuris_usuario') || '{}') } catch { return {} } })()
  const isSuperAdmin = usuario.perfil === 'superadmin'

  const menuItems = isSuperAdmin ? [
    { path: '/superadmin', icon: LayoutDashboard, label: 'SuperAdmin' },
  ] : [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/processos', icon: FileText, label: 'Processos' },
    { path: '/clientes', icon: Users, label: 'Clientes' },
    { path: '/agenda', icon: Calendar, label: 'Agenda' },
    { path: '/financeiro', icon: DollarSign, label: 'Financeiro' },
    { path: '/equipe', icon: UserCog, label: 'Equipe' },
    { path: '/configuracoes', icon: Settings, label: 'Configurações' },
  ]

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-emerald-900 text-white">
      <div className="px-6 py-6 border-b border-emerald-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
            <Scale size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold">LexJuris</h1>
            <p className="text-[10px] text-white/50 uppercase tracking-widest">Sistema Jurídico</p>
          </div>
        </div>
        {usuario.escritorio_nome && (
          <div className="mt-3 px-3 py-2 bg-white/5 rounded-lg">
            <p className="text-xs text-white/70 truncate">{usuario.escritorio_nome}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map(item => {
          const active = loc.pathname === item.path
          return (
            <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              <item.icon size={18} />{item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-emerald-800">
        <div className="px-4 py-2 mb-2">
          <p className="text-xs font-medium text-white truncate">{usuario.nome || 'Usuário'}</p>
          <p className="text-[10px] text-white/50 truncate">{usuario.oab ? `OAB ${usuario.oab}` : usuario.email}</p>
        </div>
        <button onClick={onLogout} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all">
          <LogOut size={18} />Sair
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className="hidden lg:flex w-60 flex-shrink-0 flex-col"><SidebarContent /></aside>
      <aside className={`fixed inset-y-0 left-0 z-50 w-60 flex flex-col transform transition-transform lg:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100"><Menu size={20} /></button>
          <span className="font-semibold text-emerald-900">LexJuris</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
