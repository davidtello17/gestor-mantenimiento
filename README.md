# Gestor de Mantenimiento

Aplicación web para llevar el control de las **órdenes de servicio** de un taller que recibe, repara y entrega **equipos industriales** (motores, variadores, PLC, bombas, compresores, tableros…).

**Proyecto de curso · Desarrollo de Aplicaciones Web I · Grupo 611 · UNIAJC · 2026-2**

**Integrantes:**
- Juan David Tello Yesquén
- Arvin Fajhet Villota López

**Ver en línea:** https://davidtello17.github.io/gestor-mantenimiento/

---

## ¿Qué problema resuelve?

En un taller de mantenimiento los equipos llegan, se revisan, se reparan y se entregan, y muchas veces ese seguimiento se lleva en papel o en hojas sueltas. Así es fácil perder de vista **en qué estado está cada equipo**, **qué falla tenía** y **cuánto cuesta la reparación**.

Esta aplicación permite:

- **Registrar** una orden de servicio: cliente, tipo de equipo, marca, serial, fecha de ingreso, falla reportada, estado y costo.
- **Ver** todas las órdenes en tarjetas con un color según su estado.
- **Editar** y **eliminar** órdenes.
- **Cambiar el estado** directamente desde la tarjeta: *En revisión → En reparación → Listo → Entregado*.
- **Buscar** por cliente, marca o serial y **filtrar** por tipo de equipo y por estado.
- Ver un **resumen** con cuántas órdenes hay en cada estado y el valor total.
- **Convertir el costo de USD a pesos colombianos (COP)** con la tasa del día, consultada a una API externa.
- **Guardar** todo en el navegador (`localStorage`): no se pierde al recargar la página.

> Los clientes y equipos de ejemplo son ficticios.

---

## Tecnologías

| Tecnología | Para qué |
| --- | --- |
| **HTML5** | Estructura semántica: `header`, `main`, `section`, `article`, `form`, `footer` |
| **CSS3** | Diseño con **Flexbox** y **Grid**, variables CSS, metodología **BEM** y *media queries* (responsive) |
| **JavaScript** | DOM, eventos, delegación de eventos, `localStorage`, `fetch` con `async/await` |
| **API externa** | [open.er-api.com](https://open.er-api.com/v6/latest/USD): tasa de cambio USD → COP |
| **Font Awesome** | Íconos |
| **Git y GitHub** | Control de versiones y publicación con **GitHub Pages** |

---

## Estructura

```
gestor-mantenimiento/
├── index.html        → estructura de la página
├── css/
│   └── styles.css    → estilos (BEM, Grid, Flexbox, responsive)
└── js/
    ├── currency.js   → consulta la tasa USD → COP (fetch + respaldo sin conexión)
    └── main.js       → CRUD de órdenes, filtros, estadísticas y localStorage
```

```
 Formulario ──submit──► main.js ──► arreglo "ordenes" ──► localStorage
                           │
                           ├──► render() ──► tarjetas + estadísticas
                           │
 currency.js ──fetch──► API de tasas ──► tasaCOP ──► valores en COP
```

---

## Cómo usarlo

1. Abrir la página en GitHub Pages, o abrir `index.html` con **Live Server** en VS Code.
2. Llenar el formulario **Nueva orden de servicio** y dar **Guardar orden**.
3. En cada tarjeta:
   - El selector de color cambia el **estado**.
   - **Editar** carga la orden en el formulario (el botón cambia a *Actualizar orden*).
   - **Eliminar** pide confirmación.
4. Usar el buscador y los filtros de arriba para encontrar una orden.

Los datos se guardan en el navegador. Para verlos: **F12 → Application → Local Storage → `ordenes`**.

---

## Conceptos aplicados

| Concepto | Dónde |
| --- | --- |
| `getElementById`, `querySelector` | Capturar el formulario, filtros y contenedor de órdenes |
| `createElement`, `appendChild`, `textContent` | Crear cada tarjeta; el texto del usuario va con `textContent` (seguro) |
| `addEventListener` + `preventDefault` | Guardar sin recargar la página |
| Delegación de eventos | Un solo listener en el contenedor maneja editar, eliminar y cambiar estado de todas las tarjetas |
| `map`, `filter`, `find`, `reduce`, `some` | Actualizar, eliminar, buscar, filtrar y sumar el valor total |
| `localStorage` + `JSON.stringify` / `JSON.parse` | Persistencia de las órdenes |
| `fetch` + `async/await` + `try/catch` | Tasa del dólar; si la API falla se usa una tasa aproximada |
| `toLocaleString('es-CO', { currency: 'COP' })` | Formato de moneda colombiana |
| CSS Grid + `auto-fill` / `minmax` | Las tarjetas se acomodan solas según el ancho de la pantalla |
| Media queries | Diseño para computador, tablet y celular |

---

## Aprendizajes y retos

- **Separar los datos de la vista:** todo cambio se hace sobre el arreglo `ordenes` y después se llama a `render()`, que vuelve a pintar la pantalla. Así la información en pantalla nunca queda desactualizada.
- **Delegación de eventos:** las tarjetas se crean y se borran todo el tiempo, por eso el listener va en el contenedor y no en cada botón.
- **Consumir una API externa:** `fetch` es asíncrono y puede fallar (sin internet). Por eso usamos `try/catch` y una tasa de respaldo, y la página sigue funcionando.
- **Reto: la fecha de hoy.** `new Date().toISOString()` usa la hora UTC, y en la noche (Colombia es UTC-5) mostraba la fecha del día siguiente. Se resolvió con `toLocaleDateString('en-CA')`, que da la fecha local en formato `AAAA-MM-DD`.
- **Reto: trabajo en pareja con Git.** Coordinar ramas, *pull requests* y hacer `git pull` antes de `git push` para no pisar el trabajo del otro.

---

## Uso de IA

Usamos **Claude (Anthropic)** como apoyo para explicar conceptos (DOM, delegación de eventos, `fetch`), revisar el código, encontrar errores (como el de la fecha en UTC) y redactar este README. Todo lo probamos en el navegador: crear, editar, eliminar, filtrar, cambiar estado, recargar la página y funcionar sin internet.
