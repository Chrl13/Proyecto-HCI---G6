function mostrarVentas() {
  const ventas = obtenerVentasClientes().slice().reverse();
  const lista = document.getElementById('lista-ventas');
  const resumen = document.getElementById('resumen-ventas');

  resumen.textContent = ventas.length
    ? ventas.length + ' venta(s) de clientes · ' +
      ventas.reduce((total, factura) => total + unidadesVendidas(factura), 0) + ' producto(s) vendido(s)'
    : 'Todavía no hay ventas registradas por clientes.';

  lista.replaceChildren();

  if (!ventas.length) {
    const fila = document.createElement('tr');
    const celda = crearTexto('td', 'No hay ventas para mostrar.');
    celda.colSpan = 7;
    fila.append(celda);
    lista.append(fila);
    return;
  }

  ventas.forEach(factura => {
    const estado = estadoPago(factura);
    const fechaCarritoTexto = fechaCarrito(factura) ? fechaLegible(fechaCarrito(factura)) : 'No disponible';
    const fila = document.createElement('tr');

    fila.append(
      crearTexto('td', factura.numero),
      crearTexto('td', factura.cliente),
      crearTexto('td', unidadesVendidas(factura)),
      crearTexto('td', estado, 'estado estado-' + estado.toLowerCase()),
      crearTexto('td', fechaCarritoTexto),
      crearTexto('td', fechaLegible(factura.fecha)),
      crearTexto('td', dinero(factura.total))
    );

    lista.append(fila);
  });
}

mostrarVentas();
