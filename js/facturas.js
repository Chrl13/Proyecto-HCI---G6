function mostrarHistorial(numero = '') {
  const historial = document.getElementById('historial');
  historial.replaceChildren(new Option('Selecciona una factura', ''));
  facturas.slice().reverse().forEach(factura => {
    historial.add(new Option(factura.numero + ' · ' + dinero(factura.total), factura.numero));
  });
  historial.value = numero;
}

function mostrarFactura(numero) {
  const contenedor = document.getElementById('factura');
  const factura = facturas.find(item => item.numero === numero);
  contenedor.replaceChildren();
  contenedor.hidden = !factura;
  if (!factura) return;
  const fechaCarritoTexto = fechaCarrito(factura) ? fechaLegible(fechaCarrito(factura)) : 'No disponible';

  contenedor.append(crearTexto('h3', 'BellasBotique · Factura ' + factura.numero),
    crearTexto('p', 'Fecha: ' + new Date(factura.fecha).toLocaleString('es-CR')),
    crearTexto('p', 'Cliente: ' + factura.cliente),
    crearTexto('p', 'Método de pago: ' + (factura.pago ? factura.pago.metodo : factura.metodo) + ' (simulado)'),
    crearTexto('p', 'Estado del pago: ' + estadoPago(factura)),
    crearTexto('p', 'Fecha de creación del carrito: ' + fechaCarritoTexto));
  const envoltura = crearTexto('div', '', 'tabla');
  const tabla = document.createElement('table');
  const encabezado = tabla.createTHead().insertRow();
  ['Producto', 'Cantidad', 'Precio', 'Importe'].forEach(titulo => {
    const celda = crearTexto('th', titulo);
    celda.scope = 'col';
    encabezado.append(celda);
  });
  const cuerpo = tabla.createTBody();
  factura.productos.forEach(producto => {
    const fila = cuerpo.insertRow();
    [producto.nombre, producto.cantidad, dinero(producto.precio), dinero(producto.precio * producto.cantidad)]
      .forEach(valor => fila.append(crearTexto('td', valor)));
  });
  envoltura.append(tabla);
  contenedor.append(envoltura, crearTexto('p', 'Subtotal: ' + dinero(factura.subtotal)),
    crearTexto('p', 'Impuesto (13 %): ' + dinero(factura.impuesto)),
    crearTexto('p', 'Total: ' + dinero(factura.total), 'importe'),
    crearTexto('p', 'Factura de demostración, sin validez fiscal.', 'nota'));
}

document.getElementById('historial').addEventListener('change', evento => mostrarFactura(evento.target.value));


mostrarHistorial();
const ultimaFactura = facturas[facturas.length - 1];
if (ultimaFactura) {
  document.getElementById('historial').value = ultimaFactura.numero;
  mostrarFactura(ultimaFactura.numero);
}
