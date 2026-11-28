// Resumen de los productos que se guardaron desde el carrito.
const usuario = obtenerUsuario();
document.getElementById('cliente').value = typeof usuario.nombre === 'string' ? usuario.nombre.slice(0, 80) : '';

carrito.forEach(producto => {
  document.getElementById('resumen').append(
    crearTexto('p', producto.nombre + ' — ' + producto.cantidad + ' — ' + dinero(producto.precio * producto.cantidad))
  );
});

const totales = calcularTotales(carrito);
document.getElementById('subtotal').textContent = dinero(totales.subtotal);
document.getElementById('impuesto').textContent = dinero(totales.impuesto);
document.getElementById('total').textContent = dinero(totales.total);
document.getElementById('confirmar').disabled = carrito.length === 0;
if (!carrito.length) avisar('El carrito está vacío. Regresa al carrito para agregar productos.');

document.getElementById('formulario-pago').addEventListener('submit', confirmarCompra);

function confirmarCompra(evento) {
  evento.preventDefault();
  if (!carrito.length) return;

  const numero = 'BB-' + Date.now();
  const estado = document.getElementById('estado-pago').value;
  const factura = {
    numero: numero,
    fecha: new Date().toISOString(),
    usuarioId: usuario.id == null ? null : String(usuario.id),
    rol: usuario.rol || null,
    cliente: document.getElementById('cliente').value.trim() || 'Consumidor final',
    productos: carrito.map(producto => ({ ...producto })),
    subtotal: totales.subtotal,
    impuesto: totales.impuesto,
    total: totales.total,
    estadoPago: estado,
    carritoCreadoEn: localStorage.getItem(claveCarritoCreado) || new Date().toISOString(),
    pago: {
      id: 'PAGO-' + numero,
      metodo: document.getElementById('metodo').value,
      estado: estado,
      monto: totales.total
    }
  };

  if (!guardarDatos(claveFacturas, [...facturas, factura])) return;
  facturas.push(factura);
  registrarActividad('Confirmó compra simulada', 'Factura ' + numero + ' · Pago ' + estado);
  carrito = [];
  document.getElementById('confirmar').disabled = true;
  if (!guardarDatos(claveCarrito, carrito)) {
    avisar('La factura se guardó, pero no se pudo vaciar el carrito guardado. Revisa el almacenamiento antes de otra compra.');
    return;
  }
  limpiarFechaCarrito();
  window.location.href = 'facturas.html';
}
