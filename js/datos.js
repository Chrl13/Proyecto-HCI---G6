// Claves propias para no interferir con los módulos de otros compañeros.
const claveCarrito = 'bellasbotique_carrito';
const claveFacturas = 'bellasbotique_facturas';
const moneda = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC' });
let carrito = leerDatos(claveCarrito);
let facturas = leerDatos(claveFacturas);

function leerDatos(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || '[]');
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function guardarDatos(clave, datos) {
  try {
    localStorage.setItem(clave, JSON.stringify(datos));
    return true;
  } catch {
    avisar('No se pudo guardar en este navegador. Revisa el espacio o los permisos de almacenamiento.');
    return false;
  }
}

function avisar(texto) {
  const mensaje = document.getElementById('mensaje');
  if (mensaje) mensaje.textContent = texto;
}

function dinero(valor) {
  return moneda.format(valor);
}
function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function calcularTotales(productos) {
  const subtotal = redondear(productos.reduce((suma, item) => suma + item.precio * item.cantidad, 0));
  const impuesto = redondear(subtotal * 0.13);
  return { subtotal, impuesto, total: redondear(subtotal + impuesto) };
}

function crearTexto(etiqueta, texto, clase = '') {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  elemento.className = clase;
  return elemento;
}

// Las rutas se calculan desde el archivo JS para funcionar en todas las páginas.
const rutaImagenes = new URL('../imagenes/productos/', document.currentScript.src);

function obtenerUsuario() {
  if (window.usuarioActual) return window.usuarioActual;
  try {
    return JSON.parse(localStorage.getItem('bellasbotique_usuario_actual')) || {};
  } catch {
    return {};
  }
}
