// ===== Conversión USD → COP con una API externa =====
// API gratuita, sin llave: https://open.er-api.com/v6/latest/USD
const RATE_URL = 'https://open.er-api.com/v6/latest/USD'
// Tasa de respaldo si no hay internet o la API falla
const RATE_FALLBACK = 4000

// Variable global: main.js la usa para convertir los costos
let tasaCOP = RATE_FALLBACK

async function cargarTasa() {
  const rateText = document.getElementById('rate-text')
  try {
    const respuesta = await fetch(RATE_URL)
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`)
    const datos = await respuesta.json()
    tasaCOP = datos.rates.COP
    rateText.textContent = `1 USD = ${formatoCOP(tasaCOP)} (tasa del día)`
  } catch (error) {
    tasaCOP = RATE_FALLBACK
    rateText.textContent = `1 USD ≈ ${formatoCOP(tasaCOP)} (tasa aproximada, sin conexión)`
  }
  // Avisa a main.js que la tasa cambió para que vuelva a pintar los valores
  document.dispatchEvent(new Event('tasa-lista'))
}

function aCOP(usd) {
  return usd * tasaCOP
}

function formatoCOP(valor) {
  return valor.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}

function formatoUSD(valor) {
  return valor.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

cargarTasa()
