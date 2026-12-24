// Connects each address of the website to its page.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireRole } from './components/RequireRole'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { ManageSlotsPage } from './pages/ManageSlotsPage'
import { RegisterPage } from './pages/RegisterPage'
import { SlotsPage } from './pages/SlotsPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<Layout />}>
          <Route element={<RequireRole roles={['STUDENT', 'STAFF']} />}>
            <Route path="/slots" element={<SlotsPage />} />
          </Route>
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="/admin/dashboard" element={<DashboardPage />} />
            <Route path="/admin/slots" element={<ManageSlotsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/slots" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
