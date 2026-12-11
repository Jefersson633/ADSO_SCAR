import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { ROUTES } from '../../config/routes'
import UsersView from './UsersView'

const API_URL = 'http://localhost:3000'

const ROLE_LABELS = {
  admin: 'Administrador (Doña Neila)',
  vendedor: 'Vendedor',
  repartidor: 'Repartidor / Domiciliario',
  cliente: 'Cliente'
}

const DashboardView = () => {
  const navigate = useNavigate()
  const { currentUser, logout } = useAuth()

  const [activeTab, setActiveTab] = useState('resumen')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [deliveries, setDeliveries] = useState([])

  const [newProd, setNewProd] = useState({ name: '', price: 12000, stock: 10, image: 'Feijoa(130g).png' })
  const [newOrder, setNewOrder] = useState({ cliente: '', productId: 1, cantidad: 1, metodoPago: 'Nequi' })

  const savedRole = localStorage.getItem('scar_user_role') || 'admin'
  const hasToken = Boolean(localStorage.getItem('auth_token'))

  const loadData = async () => {
    try {
      const [resProd, resOrd, resDel] = await Promise.all([
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/orders`),
        fetch(`${API_URL}/deliveries`)
      ])
      if (resProd.ok) setProducts(await resProd.json())
      if (resOrd.ok) setOrders(await resOrd.json())
      if (resDel.ok) setDeliveries(await resDel.json())
    } catch (err) {
      console.error('Error cargando datos de Dulce Dip:', err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleLogout = async () => {
    await logout()
    localStorage.removeItem('scar_user_role')
    navigate(ROUTES.LOGIN)
  }

  const handleAddProduct = async (e) => {
    e.preventDefault()
    const payload = {
      ...newProd,
      price: Number(newProd.price),
      stock: Number(newProd.stock),
      categoryId: 1
    }
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (res.ok) {
      setNewProd({ name: '', price: 12000, stock: 10, image: 'Feijoa(130g).png' })
      loadData()
    }
  }

  const handleDeleteProduct = async (id) => {
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' })
    loadData()
  }

  const handleAddOrder = async (e) => {
    e.preventDefault()
    const selected = products.find((p) => Number(p.id) === Number(newOrder.productId))
    const total = (selected ? Number(selected.price) : 12000) * Number(newOrder.cantidad)
    const payload = {
      cliente: newOrder.cliente,
      productId: Number(newOrder.productId),
      cantidad: Number(newOrder.cantidad),
      total,
      metodoPago: newOrder.metodoPago,
      estado: 'Completado',
      fecha: new Date().toISOString().slice(0, 10)
    }
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (res.ok) {
      setNewOrder({ cliente: '', productId: products[0]?.id || 1, cantidad: 1, metodoPago: 'Nequi' })
      loadData()
    }
  }

  const handleCycleDelivery = async (delivery) => {
    const nextState =
      delivery.estado === 'Pendiente'
        ? 'En camino'
        : delivery.estado === 'En camino'
        ? 'Entregado'
        : 'Pendiente'

    await fetch(`${API_URL}/deliveries/${delivery.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nextState })
    })
    loadData()
  }

  const totalVentas = orders.reduce((acc, o) => acc + Number(o.total || 0), 0)
  const totalUnidades = products.reduce((acc, p) => acc + Number(p.stock || 0), 0)

  const cardStyle = {
    backgroundColor: '#1A2421',
    border: '1px solid rgba(198, 175, 105, 0.35)',
    borderRadius: '14px'
  }

  return (
    <div data-bs-theme="dark" style={{ backgroundColor: '#121A18', color: '#E2E8F0', minHeight: '100vh' }}>
      <nav
        className="navbar navbar-expand-lg px-4 py-3"
        style={{ backgroundColor: '#1A2421', borderBottom: '1px solid rgba(198, 175, 105, 0.35)' }}
      >
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-3">
            <img
              src="/img/Logo software.png"
              alt="Logo SCAR"
              width="44"
              height="46"
              onError={(e) => {
                e.currentTarget.src = '/img/Logo empresa.jpg'
              }}
            />
            <div>
              <span className="fw-bold d-block" style={{ color: '#C6AF69', letterSpacing: '0.5px' }}>
                SISTEMA SCAR • DULCE DIP
              </span>
              <small className="text-light opacity-75">{ROLE_LABELS[savedRole] || 'Administrador'}</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-success bg-opacity-25 text-success border border-success px-3 py-2">
              <i className="bi bi-shield-lock-fill me-1"></i>
              {hasToken ? 'JWT Activo' : 'Sin Sesión'}
            </span>
            <div className="text-end d-none d-md-block">
              <div className="small fw-bold text-light">{currentUser?.name || 'Neila Administradora'}</div>
              <div className="small text-secondary">{currentUser?.email || 'admin@dulcedip.com'}</div>
            </div>
            <button onClick={handleLogout} className="btn btn-outline-danger btn-sm fw-bold">
              <i className="bi bi-box-arrow-right me-1"></i> Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="d-flex flex-wrap gap-2 mb-4">
          {[
            { id: 'resumen', label: 'Panel General', icon: 'bi-speedometer2' },
            { id: 'productos', label: 'Inventario Queso Crema', icon: 'bi-box-seam' },
            { id: 'pedidos', label: 'Ventas y Pedidos', icon: 'bi-receipt' },
            { id: 'domicilios', label: 'Domicilios', icon: 'bi-truck' },
            { id: 'usuarios', label: 'Usuarios SCAR', icon: 'bi-people' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`btn btn-sm fw-bold px-3 py-2 ${
                activeTab === tab.id ? 'btn-success' : 'btn-dark text-light'
              }`}
              style={{
                border: activeTab === tab.id ? '1px solid #C6AF69' : '1px solid rgba(198, 175, 105, 0.25)'
              }}
            >
              <i className={`bi ${tab.icon} me-2`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'resumen' && (
          <>
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="p-3 h-100" style={cardStyle}>
                  <small className="text-secondary d-block">Sabores Activos</small>
                  <h3 className="fw-bold mt-1 mb-0" style={{ color: '#C6AF69' }}>{products.length}</h3>
                  <small className="text-success">{totalUnidades} frascos en stock</small>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-3 h-100" style={cardStyle}>
                  <small className="text-secondary d-block">Ingresos por Ventas</small>
                  <h3 className="fw-bold mt-1 mb-0 text-success">${totalVentas.toLocaleString('es-CO')}</h3>
                  <small className="text-light opacity-75">{orders.length} pedidos registrados</small>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-3 h-100" style={cardStyle}>
                  <small className="text-secondary d-block">Domicilios</small>
                  <h3 className="fw-bold mt-1 mb-0" style={{ color: '#C6AF69' }}>{deliveries.length}</h3>
                  <small className="text-warning">Seguimiento en tiempo real</small>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-3 h-100" style={cardStyle}>
                  <small className="text-secondary d-block">Seguridad MVC</small>
                  <h5 className="fw-bold mt-2 mb-0 text-success">Autenticado JWT</h5>
                  <small className="text-light opacity-75">API JSON Server :3000</small>
                </div>
              </div>
            </div>

            <div className="p-4" style={cardStyle}>
              <h5 className="fw-bold mb-3" style={{ color: '#C6AF69' }}>
                Catálogo Artesanal • Dulce Dip
              </h5>
              <div className="row g-3">
                {products.map((p) => (
                  <div key={p.id} className="col-md-4">
                    <div
                      className="p-3 d-flex align-items-center gap-3 h-100"
                      style={{ backgroundColor: '#121A18', borderRadius: '10px', border: '1px solid rgba(198,175,105,0.2)' }}
                    >
                      <img
                        src={`/img/${p.image}`}
                        alt={p.name}
                        width="58"
                        height="58"
                        style={{ objectFit: 'contain' }}
                        onError={(e) => {
                          e.currentTarget.src = '/img/Logo empresa.jpg'
                        }}
                      />
                      <div>
                        <div className="fw-bold text-light">{p.name}</div>
                        <div className="small" style={{ color: '#C6AF69' }}>
                          ${Number(p.price).toLocaleString('es-CO')} COP
                        </div>
                        <span className="badge bg-secondary mt-1">Stock: {p.stock} uds</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'productos' && (
          <div className="p-4" style={cardStyle}>
            <h5 className="fw-bold mb-3" style={{ color: '#C6AF69' }}>
              Gestión de Productos • Queso Crema Dulce Dip
            </h5>
            <form onSubmit={handleAddProduct} className="row g-2 mb-4">
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="Nombre (Ej: Queso Crema Mora 130g)"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="Precio"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="Stock"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <select
                  className="form-select bg-dark text-light border-secondary"
                  value={newProd.image}
                  onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                >
                  <option value="Feijoa(130g).png">Feijoa</option>
                  <option value="Café(130g).png">Café</option>
                  <option value="Durazno(130g).png">Durazno</option>
                  <option value="Maracuya(130g).png">Maracuyá</option>
                  <option value="Fresa(130g).png">Fresa</option>
                  <option value="Mango(230g).png">Mango</option>
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-success w-100 fw-bold" style={{ border: '1px solid #C6AF69' }}>
                  + Agregar
                </button>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr style={{ color: '#C6AF69' }}>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th className="text-end">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <img
                          src={`/img/${p.image}`}
                          alt={p.name}
                          width="36"
                          height="36"
                          className="me-2"
                          style={{ objectFit: 'contain' }}
                          onError={(e) => {
                            e.currentTarget.src = '/img/Logo empresa.jpg'
                          }}
                        />
                        {p.name}
                      </td>
                      <td>${Number(p.price).toLocaleString('es-CO')}</td>
                      <td>{p.stock} uds</td>
                      <td className="text-end">
                        <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-sm btn-outline-danger">
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pedidos' && (
          <div className="p-4" style={cardStyle}>
            <h5 className="fw-bold mb-3" style={{ color: '#C6AF69' }}>
              Registro de Ventas • Dulce Dip
            </h5>
            <form onSubmit={handleAddOrder} className="row g-2 mb-4">
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="Nombre del Cliente"
                  value={newOrder.cliente}
                  onChange={(e) => setNewOrder({ ...newOrder, cliente: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select bg-dark text-light border-secondary"
                  value={newOrder.productId}
                  onChange={(e) => setNewOrder({ ...newOrder, productId: e.target.value })}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (${Number(p.price).toLocaleString('es-CO')})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <input
                  type="number"
                  min="1"
                  className="form-control bg-dark text-light border-secondary"
                  value={newOrder.cantidad}
                  onChange={(e) => setNewOrder({ ...newOrder, cantidad: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-1">
                <select
                  className="form-select bg-dark text-light border-secondary"
                  value={newOrder.metodoPago}
                  onChange={(e) => setNewOrder({ ...newOrder, metodoPago: e.target.value })}
                >
                  <option value="Nequi">Nequi</option>
                  <option value="Daviplata">Daviplata</option>
                  <option value="Efectivo">Efectivo</option>
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-success w-100 fw-bold" style={{ border: '1px solid #C6AF69' }}>
                  Registrar Venta
                </button>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr style={{ color: '#C6AF69' }}>
                    <th>#</th>
                    <th>Cliente</th>
                    <th>Cantidad</th>
                    <th>Total</th>
                    <th>Pago</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>{o.cliente}</td>
                      <td>{o.cantidad} uds</td>
                      <td className="text-success fw-bold">${Number(o.total).toLocaleString('es-CO')}</td>
                      <td>{o.metodoPago}</td>
                      <td>{o.fecha}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'domicilios' && (
          <div className="p-4" style={cardStyle}>
            <h5 className="fw-bold mb-3" style={{ color: '#C6AF69' }}>
              Control de Domicilios y Repartidores
            </h5>
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr style={{ color: '#C6AF69' }}>
                    <th>Pedido #</th>
                    <th>Dirección de Entrega</th>
                    <th>Repartidor</th>
                    <th>Estado</th>
                    <th className="text-end">Actualizar</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d) => (
                    <tr key={d.id}>
                      <td>#{d.orderId}</td>
                      <td>{d.direccion}</td>
                      <td>{d.repartidor}</td>
                      <td>
                        <span
                          className={`badge ${
                            d.estado === 'Entregado'
                              ? 'bg-success'
                              : d.estado === 'En camino'
                              ? 'bg-warning text-dark'
                              : 'bg-secondary'
                          }`}
                        >
                          {d.estado}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          onClick={() => handleCycleDelivery(d)}
                          className="btn btn-sm btn-outline-warning"
                        >
                          Cambiar Estado
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'usuarios' && (
          <div className="p-4" style={cardStyle}>
            <UsersView />
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardView