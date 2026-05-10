/**
 * Cambia solo la URL base si la IP del backend (Ubuntu) cambia.
 * Ejemplo: "http://192.168.1.9:3000"
 */
const API_BASE = "http://192.168.1.9:3000";

const statusEl = document.getElementById("status");
const errorBox = document.getElementById("errorBox");
const listaEl = document.getElementById("lista");
const btnRefresh = document.getElementById("btnRefresh");
const apiHint = document.getElementById("apiHint");

apiHint.textContent = API_BASE;

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("error--hidden");
}

function hideError() {
  errorBox.classList.add("error--hidden");
  errorBox.textContent = "";
}

function formatPrecio(n) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

function renderArticulos(articulos) {
  listaEl.innerHTML = "";
  articulos.forEach((a) => {
    const li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <span class="card__id">#${a.id}</span>
      <div class="card__body">
        <p class="card__nombre">${escapeHtml(a.nombre)}</p>
        <p class="card__meta">${escapeHtml(a.categoria)}</p>
      </div>
      <span class="card__precio">${formatPrecio(a.precio)}</span>
      <span class="card__stock">Stock: ${Number(a.stock)} unidades</span>
    `;
    listaEl.appendChild(li);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function cargar() {
  hideError();
  statusEl.textContent = "Cargando artículos…";
  listaEl.innerHTML = "";

  const url = `${API_BASE.replace(/\/$/, "")}/api/articulos`;

  try {
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) {
      throw new Error(`El servidor respondió ${res.status}`);
    }
    const data = await res.json();

    if (!data.ok || !Array.isArray(data.articulos)) {
      throw new Error("Formato de respuesta inesperado");
    }

    if (data.articulos.length === 0) {
      statusEl.textContent = "No hay artículos.";
      return;
    }

    renderArticulos(data.articulos);
    statusEl.textContent = `${data.total} artículo(s) cargados.`;
  } catch (err) {
    showError(
      err.message ||
        "No se pudo conectar con la API. Revisa la IP en js/app.js, que el backend esté en marcha y el firewall."
    );
    statusEl.textContent = "Error al cargar.";
  }
}

btnRefresh.addEventListener("click", () => {
  cargar();
});

cargar();
