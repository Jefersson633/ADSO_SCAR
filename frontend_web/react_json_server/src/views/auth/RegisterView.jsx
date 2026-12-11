import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { ROUTES } from '../../config/routes'

const RegisterView = () => {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.password) {
      setError('Por favor complete todos los campos')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    setLoading(true)
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      })
      setSuccess('Usuario registrado exitosamente en SCAR. Redirigiendo...')
      setTimeout(() => navigate(ROUTES.LOGIN), 1500)
    } catch (err) {
      setError(err?.error || 'No se pudo registrar el usuario')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ backgroundColor: '#121A18', color: '#E2E8F0', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ backgroundColor: '#1A2421', border: '1px solid rgba(198, 175, 105, 0.35)', borderRadius: '16px', width: '100%', maxWidth: '440px', padding: '2rem' }}>
        <div className="text-center mb-4">
          <img
            src="/img/Logo software.png"
            alt="Logo SCAR"
            width="72"
            height="76"
            className="mb-2"
            onError={(e) => { e.currentTarget.src = '/img/Logo empresa.jpg' }}
          />
          <h4 className="fw-bold text-warning mb-1">REGISTRO EN SCAR</h4>
          <p className="small text-light opacity-75 mb-0">Crear cuenta • Dulce Dip</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-light fw-bold">Nombre Completo</label>
            <input
              type="text"
              name="name"
              className="form-control bg-dark text-light border-secondary"
              placeholder="Ej: Neila Administradora"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small text-light fw-bold">Correo Electrónico</label>
            <input
              type="email"
              name="email"
              className="form-control bg-dark text-light border-secondary"
              placeholder="usuario@dulcedip.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small text-light fw-bold">Contraseña</label>
            <input
              type="password"
              name="password"
              className="form-control bg-dark text-light border-secondary"
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label small text-light fw-bold">Confirmar Contraseña</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control bg-dark text-light border-secondary"
              placeholder="Repita su contraseña"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-success fw-bold w-100 py-2 mb-3"
            style={{ border: '1px solid #C6AF69' }}
          >
            <i className="bi bi-person-check me-2"></i>
            {loading ? 'REGISTRANDO...' : 'CREAR CUENTA SCAR'}
          </button>

          <div className="text-center">
            <Link to={ROUTES.LOGIN} className="small text-warning text-decoration-none">
              <i className="bi bi-arrow-left me-1"></i> Volver al Inicio de Sesión
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RegisterView
