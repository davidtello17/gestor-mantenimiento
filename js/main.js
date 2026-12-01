// ===== Configuración =====
const STORAGE_KEY = 'ordenes'

// ===== Elementos del DOM =====
const form = document.getElementById('order-form')
const formTitle = document.getElementById('form-title')
const submitButton = document.getElementById('submit-button')
const cancelButton = document.getElementById('cancel-button')
const costInput = document.getElementById('cost')
const costCop = document.getElementById('cost-cop')
const ordersContainer = document.getElementById('orders')
const ordersEmpty = document.getElementById('orders-empty')
const ordersCount = document.getElementById('orders-count')
const searchInput = document.getElementById('search')
const filterType = document.getElementById('filter-type')
const filterStatus = document.getElementById('filter-status')

// Relación: id del campo en el HTML → propiedad de la orden
const campos = {
  client: 'cliente',
  type: 'tipo',
  brand: 'marca',
  serial: 'serial',
  date: 'fecha',
  issue: 'falla',
  status: 'estado',
  cost: 'costo'
}

// Clase CSS de cada estado (para el color de la etiqueta)
const clasesEstado = {
  'En revisión': 'review',
  'En reparación': 'repair',
  Listo: 'ready',
  Entregado: 'delivered'
}

// Órdenes de ejemplo (equipos ficticios) para la primera vez
const ordenesEjemplo = [
  { id: 1, cliente: 'Ingenio La Esperanza', tipo: 'Motor eléctrico', marca: 'Siemens', serial: 'SM-4471', fecha: '2026-11-20', falla: 'Ruido en rodamientos y sobrecalentamiento', estado: 'En reparación', costo: 180 },
  { id: 2, cliente: 'Plásticos del Pacífico', tipo: 'Variador de frecuencia', marca: 'ABB', serial: 'ACS-580-09', fecha: '2026-11-24', falla: 'Falla de sobrecorriente al arrancar', estado: 'En revisión', costo: 95 },
  { id: 3, cliente: 'Lácteos Valle', tipo: 'PLC', marca: 'Allen-Bradley', serial: 'AB-1769-L33', fecha: '2026-11-15', falla: 'No comunica por Ethernet', estado: 'Listo', costo: 250 }
]

// ===== Estado de la aplicación =====
let ordenes = leerOrdenes()
let idEditando = null // null = crear | número = editar esa orden

// ===== localStorage =====
function leerOrdenes() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : ordenesEjemplo
  } catch (error) {
    return ordenesEjemplo
  }
}

function guardarOrdenes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ordenes))
}

// ===== Formulario =====
function leerFormulario() {
  const datos = {}
  Object.entries(campos).forEach(([idCampo, propiedad]) => {
    datos[propiedad] = document.getElementById(idCampo).value.trim()
  })
  datos.costo = Number(datos.costo)
  return datos
}

function llenarFormulario(orden) {
  Object.entries(campos).forEach(([idCampo, propiedad]) => {
    document.getElementById(idCampo).value = orden[propiedad]
  })
  actualizarCostoCop()
}

function actualizarCostoCop() {
  costCop.textContent = `≈ ${formatoCOP(aCOP(Number(costInput.value) || 0))}`
}

function empezarEdicion(id) {
  const orden = ordenes.find((o) => o.id === id)
  llenarFormulario(orden)
  idEditando = id
  formTitle.textContent = `Editar orden #${id}`
  submitButton.innerHTML = '<i class="fa-solid fa-pen" aria-hidden="true"></i> Actualizar orden'
  cancelButton.hidden = false
  form.scrollIntoView({ behavior: 'smooth' })
}

function terminarEdicion() {
  idEditando = null
  form.reset()
  document.getElementById('date').value = hoy()
  actualizarCostoCop()
  formTitle.textContent = 'Nueva orden de servicio'
  submitButton.innerHTML = '<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i> Guardar orden'
  cancelButton.hidden = true
}

function hoy() {
  // Fecha local en formato AAAA-MM-DD (el que usa <input type="date">)
  return new Date().toLocaleDateString('en-CA')
}

// ===== CRUD =====
function crearOrden(datos) {
  const siguienteId = ordenes.length ? Math.max(...ordenes.map((o) => o.id)) + 1 : 1
  ordenes.push({ id: siguienteId, ...datos })
}

function actualizarOrden(id, datos) {
  ordenes = ordenes.map((o) => (o.id === id ? { id, ...datos } : o))
}

function eliminarOrden(id) {
  ordenes = ordenes.filter((o) => o.id !== id)
}

function cambiarEstado(id, estado) {
  ordenes = ordenes.map((o) => (o.id === id ? { ...o, estado } : o))
}

// ===== Filtros =====
function ordenesFiltradas() {
  const texto = searchInput.value.trim().toLowerCase()
  const tipo = filterType.value
  const estado = filterStatus.value

  return ordenes.filter((o) => {
    const coincideTexto = [o.cliente, o.marca, o.serial].some((valor) =>
      valor.toLowerCase().includes(texto)
    )
    const coincideTipo = !tipo || o.tipo === tipo
    const coincideEstado = !estado || o.estado === estado
    return coincideTexto && coincideTipo && coincideEstado
  })
}

// ===== Pintar en pantalla =====
function crearTarjeta(orden) {
  const tarjeta = document.createElement('article')
  tarjeta.className = `order order--${clasesEstado[orden.estado]}`
  tarjeta.dataset.id = orden.id

  const opcionesEstado = Object.keys(clasesEstado)
    .map((e) => `<option value="${e}" ${e === orden.estado ? 'selected' : ''}>${e}</option>`)
    .join('')

  tarjeta.innerHTML = `
    <header class="order__header">
      <span class="order__id">#${orden.id}</span>
      <select class="order__status order__status--${clasesEstado[orden.estado]}" data-action="status" aria-label="Cambiar estado">
        ${opcionesEstado}
      </select>
    </header>
    <h3 class="order__client"></h3>
    <p class="order__equipment"><i class="fa-solid fa-gear" aria-hidden="true"></i> <span></span></p>
    <p class="order__issue"></p>
    <dl class="order__details">
      <div><dt>Ingreso</dt><dd>${orden.fecha}</dd></div>
      <div><dt>Costo</dt><dd>${formatoUSD(orden.costo)}<br><small>${formatoCOP(aCOP(orden.costo))}</small></dd></div>
    </dl>
    <footer class="order__actions">
      <button class="order__button order__button--edit" data-action="edit"><i class="fa-solid fa-pen" aria-hidden="true"></i> Editar</button>
      <button class="order__button order__button--delete" data-action="delete"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Eliminar</button>
    </footer>
  `
  // Los datos que escribe el usuario van con textContent (seguro)
  tarjeta.querySelector('.order__client').textContent = orden.cliente
  tarjeta.querySelector('.order__equipment span').textContent = `${orden.tipo} · ${orden.marca} · S/N ${orden.serial}`
  tarjeta.querySelector('.order__issue').textContent = orden.falla
  return tarjeta
}

function renderEstadisticas() {
  const contar = (estado) => ordenes.filter((o) => o.estado === estado).length
  const totalUsd = ordenes.reduce((suma, o) => suma + o.costo, 0)

  document.getElementById('stat-total').textContent = ordenes.length
  document.getElementById('stat-review').textContent = contar('En revisión')
  document.getElementById('stat-repair').textContent = contar('En reparación')
  document.getElementById('stat-ready').textContent = contar('Listo')
  document.getElementById('stat-delivered').textContent = contar('Entregado')
  document.getElementById('stat-money').textContent = formatoCOP(aCOP(totalUsd))
}

function render() {
  const lista = ordenesFiltradas()
  ordersContainer.innerHTML = ''
  lista
    .slice()
    .sort((a, b) => b.id - a.id) // las más nuevas primero
    .forEach((orden) => ordersContainer.appendChild(crearTarjeta(orden)))

  ordersCount.textContent = lista.length
  ordersEmpty.hidden = lista.length > 0
  renderEstadisticas()
}

// ===== Eventos =====
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const datos = leerFormulario()

  if (idEditando === null) {
    crearOrden(datos)
  } else {
    actualizarOrden(idEditando, datos)
  }
  guardarOrdenes()
  terminarEdicion()
  render()
})

cancelButton.addEventListener('click', terminarEdicion)
costInput.addEventListener('input', actualizarCostoCop)

// Filtros: se vuelve a pintar cada vez que cambian
searchInput.addEventListener('input', render)
filterType.addEventListener('change', render)
filterStatus.addEventListener('change', render)

// Delegación de eventos en el contenedor de órdenes
ordersContainer.addEventListener('click', (event) => {
  const boton = event.target.closest('button')
  if (!boton) return
  const id = Number(boton.closest('.order').dataset.id)

  if (boton.dataset.action === 'edit') {
    empezarEdicion(id)
  }

  if (boton.dataset.action === 'delete') {
    const orden = ordenes.find((o) => o.id === id)
    if (confirm(`¿Eliminar la orden #${id} de ${orden.cliente}?`)) {
      eliminarOrden(id)
      guardarOrdenes()
      if (idEditando === id) terminarEdicion()
      render()
    }
  }
})

ordersContainer.addEventListener('change', (event) => {
  if (event.target.dataset.action !== 'status') return
  const id = Number(event.target.closest('.order').dataset.id)
  cambiarEstado(id, event.target.value)
  guardarOrdenes()
  render()
})

// Cuando llega la tasa del día, se actualizan los valores en COP
document.addEventListener('tasa-lista', () => {
  actualizarCostoCop()
  render()
})

// ===== Inicio =====
document.getElementById('date').value = hoy()
render()
