import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './views/Login'
import Layout from './components/Layout'
import Dashboard from './views/Dashboard'
import Processos from './views/Processos'
import Clientes from './views/Clientes'
import Agenda from './views/Agenda'
import Financeiro from './views/Financeiro'
import Equipe from './views/Equipe'
import Configuracoes from './views/Configuracoes'
import SuperAdmin from './views/SuperAdmin'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('lexjuris_token')) setIsAuthenticated(true)
  }, [])

  const handleLogin = (usuario?: any) => {
    setIsAuthenticated(true)
    if (usuario?.perfil === 'superadmin') window.location.href = '/superadmin'
  }

  const handleLogout = () => {
    localStorage.removeItem('lexjuris_token')
    localStorage.removeItem('lexjuris_usuario')
    setIsAuthenticated(false)
  }

  const isSuperAdmin = () => {
    try { return JSON.parse(localStorage.getItem('lexjuris_usuario') || '{}').perfil === 'superadmin' } catch { return false }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to={isSuperAdmin() ? '/superadmin' : '/'} replace />} />
        <Route path="/superadmin" element={isAuthenticated && isSuperAdmin() ? <Layout onLogout={handleLogout}><SuperAdmin /></Layout> : <Navigate to="/login" replace />} />
        <Route path="/*" element={isAuthenticated && !isSuperAdmin() ? (
          <Layout onLogout={handleLogout}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/processos" element={<Processos />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/agenda" element={<Agenda />} />
              <Route path="/financeiro" element={<Financeiro />} />
              <Route path="/equipe" element={<Equipe />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
            </Routes>
          </Layout>
        ) : <Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
