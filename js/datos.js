// Claves propias para no interferir con los módulos de otros compañeros.
const claveCarrito = 'bellasbotique_carrito';
const claveFacturas = 'bellasbotique_facturas';
const claveBitacora = 'bellasbotique_bitacora';
const claveCarritoCreado = 'bellasbotique_carrito_creado';
const moneda = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC' });
let carrito = leerDatos(claveCarrito);
let facturas = leerDatos(claveFacturas);
let bitacora = leerDatos(claveBitacora);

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

function registrarActividad(accion, detalle = '') {
  const sesion = typeof obtenerSesion === 'function' ? obtenerSesion() : null;
  const registro = {
    id: bitacora.length ? Math.max(...bitacora.map(item => Number(item.id) || 0)) + 1 : 1,
    fecha: new Date().toISOString(),
    idUsuario: sesion ? sesion.id : null,
    nombre: sesion ? sesion.nombre + ' ' + sesion.apellidos : 'Sistema',
    rol: sesion ? sesion.rol : 'Sistema',
    accion: accion,
    detalle: detalle || ''
  };
  const actualizados = [...bitacora, registro].slice(-500);
  if (!guardarDatos(claveBitacora, actualizados)) return false;
  bitacora = actualizados;
  return true;
}

function fechaLegible(fecha) {
  if (!fecha) return 'No disponible';
  const objeto = new Date(fecha);
  return isNaN(objeto.getTime()) ? 'No disponible' : objeto.toLocaleString('es-CR');
}

function estadoPago(factura) {
  const estado = factura && (factura.estadoPago || (factura.pago && factura.pago.estado));
  if (['Exitoso', 'Fallido', 'Pendiente'].includes(estado)) return estado;
  if (estado === 'Simulado') return 'Exitoso';
  return 'Pendiente';
}

function fechaCarrito(factura) {
  return factura ? (factura.carritoCreadoEn || factura.carritoCreado || null) : null;
}

function registrarInicioCarrito() {
  if (!localStorage.getItem(claveCarritoCreado)) {
    localStorage.setItem(claveCarritoCreado, new Date().toISOString());
  }
}

function limpiarFechaCarrito() {
  localStorage.removeItem(claveCarritoCreado);
}

function unidadesVendidas(factura) {
  if (!factura || !Array.isArray(factura.productos)) return 0;
  return factura.productos.reduce((total, producto) => total + (Number(producto.cantidad) || 0), 0);
}

function ingresosVenta(factura) {
  return estadoPago(factura) === 'Exitoso' ? Number(factura.total) || 0 : 0;
}

function esVentaDeCliente(factura) {
  if (!factura) return false;
  if (factura.rol === 'Administrador' || factura.rol === 'Vendedor') return false;
  if (factura.rol === 'Cliente') return true;
  const usuariosDisponibles = typeof usuarios !== 'undefined' && Array.isArray(usuarios) ? usuarios : [];
  const usuario = usuariosDisponibles.find(item => String(item.id) === String(factura.usuarioId));
  return !usuario || usuario.rol === 'Cliente';
}

function obtenerVentasClientes() {
  return facturas.filter(esVentaDeCliente);
}
