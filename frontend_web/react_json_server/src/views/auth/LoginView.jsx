import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { ROUTES } from '../../config/routes'

const LoginView = () => {
  const navigate = useNavigate()
  const { login, loading } = useAuth()
  const [rol, setRol] = useState('admin')
  const [email, setEmail] = useState('admin@dulcedip.com')
  const [password, setPassword] = useState('123456')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login({ email, password })
      localStorage.setItem('scar_user_role', rol)
      navigate(ROUTES.DASHBOARD)
    } catch (err) {
      setError(err?.error || 'Usuario o contraseña incorrectos.')
    }
  }

  return (
    <div style={{ backgroundColor: '#121A18', color: '#E2E8F0', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ backgroundColor: '#1A2421', border: '1px solid rgba(198, 175, 105, 0.35)', borderRadius: '16px', width: '100%', maxWidth: '420px', padding: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <div className="text-center mb-4">
          <img src="/img/Logo software.png" alt="Logo SCAR" width="80" height="84" className="mb-2" onError={(e) => { e.currentTarget.src = '/img/Logo empresa.jpg' }} />
          <h4 className="fw-bold text-warning mb-1">SISTEMA SCAR</h4>
          <p className="small text-light opacity-75 mb-0">Control &amp; Administración • Dulce Dip</p>
        </div>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-light fw-bold">Seleccionar Rol de Acceso</label>
            <select className="form-select bg-dark text-light border-secondary" value={rol} onChange={(e) => setRol(e.target.value)} required>
              <option value="admin">Administrador (Doña Neila)</option>
              <option value="vendedor">Vendedor</option>
              <option value="repartidor">Repartidor / Domiciliario</option>
              <option value="cliente">Cliente</option>
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label small text-light fw-bold">Usuario / Correo</label>
            <input type="email" className="form-control bg-dark text-light border-secondary" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="mb-4">
            <label className="form-label small text-light fw-bold">Contraseña</label>
            <input type="password" className="form-control bg-dark text-light border-secondary" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-success fw-bold w-100 py-2 mb-3" style={{ border: '1px solid #C6AF69' }}>
            <i className="bi bi-box-arrow-in-right me-1"></i> {loading ? 'VALIDANDO...' : 'INGRESAR AL SISTEMA'}
          </button>
          <div className="text-center">
            <Link to={ROUTES.REGISTER} className="small text-warning text-decoration-none">
              <i className="bi bi-person-plus me-1"></i> Registrar nuevo usuario en SCAR
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LoginView
