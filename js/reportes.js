function clavePeriodo(fecha, tipo) {
  const objeto = new Date(fecha);
  if (isNaN(objeto.getTime())) return '';
  const anio = objeto.getFullYear();
  const mes = String(objeto.getMonth() + 1).padStart(2, '0');
  if (tipo === 'mes') return anio + '-' + mes;
  return anio + '-' + mes + '-' + String(objeto.getDate()).padStart(2, '0');
}

function etiquetaPeriodo(clave, tipo) {
  const partes = clave.split('-');
  if (tipo === 'mes') return partes[1] + '/' + partes[0];
  return partes[2] + '/' + partes[1] + '/' + partes[0];
}

function obtenerFiltroFechas() {
  const desde = document.getElementById('fecha-desde').value;
  const hasta = document.getElementById('fecha-hasta').value;

  if (desde && hasta && desde > hasta) {
    avisar('La fecha "Desde" no puede ser mayor que la fecha "Hasta".');
    return null;
  }

  return { desde: desde, hasta: hasta };
}

function etiquetaSeleccion(filtro) {
  if (filtro.desde && filtro.hasta) {
    return etiquetaPeriodo(filtro.desde, 'dia') + ' al ' + etiquetaPeriodo(filtro.hasta, 'dia');
  }
  if (filtro.desde) return 'Desde ' + etiquetaPeriodo(filtro.desde, 'dia');
  if (filtro.hasta) return 'Hasta ' + etiquetaPeriodo(filtro.hasta, 'dia');
  return 'Todas las fechas';
}

function ventasFiltradas(filtro) {
  return obtenerVentasClientes().filter(factura => {
    const clave = clavePeriodo(factura.fecha, 'dia');
    if (!clave) return false;
    if (filtro.desde && clave < filtro.desde) return false;
    if (filtro.hasta && clave > filtro.hasta) return false;
    return true;
  });
}

function agruparVentas(tipo, ventas, filtro) {
  const grupos = new Map();

  if (tipo === 'rango') {
    if (!ventas.length) return [];
    const grupo = { productos: 0, ingresos: 0, ventas: 0 };
    ventas.forEach(factura => {
      grupo.productos += unidadesVendidas(factura);
      grupo.ingresos += ingresosVenta(factura);
      grupo.ventas += 1;
    });
    grupos.set(etiquetaSeleccion(filtro), grupo);
    return [...grupos.entries()];
  }

  ventas.forEach(factura => {
    const clave = clavePeriodo(factura.fecha, tipo);
    if (!clave) return;

    const grupo = grupos.get(clave) || { productos: 0, ingresos: 0, ventas: 0 };
    grupo.productos += unidadesVendidas(factura);
    grupo.ingresos += ingresosVenta(factura);
    grupo.ventas += 1;
    grupos.set(clave, grupo);
  });

  return [...grupos.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function mostrarConsulta() {
  const filtro = obtenerFiltroFechas();
  if (!filtro) return;
  avisar('');

  const tipo = document.getElementById('agrupacion').value;
  const ventas = ventasFiltradas(filtro);
  const grupos = agruparVentas(tipo, ventas, filtro);
  const lista = document.getElementById('lista-consulta');
  const resumen = document.getElementById('resumen-consulta');
  const encabezado = document.getElementById('periodo-encabezado');

  encabezado.textContent = tipo === 'mes' ? 'Mes' : (tipo === 'rango' ? 'Rango' : 'Fecha');
  resumen.textContent = ventas.length
    ? ventas.length + ' venta(s) · ' +
      ventas.reduce((total, factura) => total + unidadesVendidas(factura), 0) +
      ' producto(s) vendido(s) · ' + etiquetaSeleccion(filtro)
    : 'No hay ventas de clientes para ' + etiquetaSeleccion(filtro).toLowerCase() + '.';

  lista.replaceChildren();

  if (!grupos.length) {
    const fila = document.createElement('tr');
    const celda = crearTexto('td', 'No hay datos para la consulta seleccionada.');
    celda.colSpan = 4;
    fila.append(celda);
    lista.append(fila);
  } else {
    grupos.forEach(([clave, grupo]) => {
      const fila = document.createElement('tr');
      fila.append(
        crearTexto('td', tipo === 'rango' ? clave : etiquetaPeriodo(clave, tipo)),
        crearTexto('td', grupo.ventas),
        crearTexto('td', grupo.productos),
        crearTexto('td', dinero(redondear(grupo.ingresos)))
      );
      lista.append(fila);
    });
  }

  mostrarDetalleReportes(ventas);
}

function mostrarDetalleReportes(ventas) {
  const lista = document.getElementById('lista-detalle-reportes');
  lista.replaceChildren();

  if (!ventas.length) {
    const fila = document.createElement('tr');
    const celda = crearTexto('td', 'No hay ventas para mostrar.');
    celda.colSpan = 6;
    fila.append(celda);
    lista.append(fila);
    return;
  }

  ventas.slice().reverse().forEach(factura => {
    const estado = estadoPago(factura);
    const productos = Array.isArray(factura.productos) ? factura.productos : [];
    const detalle = productos
      .map(producto => producto.nombre + ' (' + producto.cantidad + ')')
      .join(', ');
    const fila = document.createElement('tr');

    fila.append(
      crearTexto('td', factura.numero),
      crearTexto('td', fechaLegible(factura.fecha)),
      crearTexto('td', estado, 'estado estado-' + estado.toLowerCase()),
      crearTexto('td', fechaCarrito(factura) ? fechaLegible(fechaCarrito(factura)) : 'No disponible'),
      crearTexto('td', detalle),
      crearTexto('td', dinero(factura.total))
    );

    lista.append(fila);
  });
}

document.getElementById('formulario-consulta').addEventListener('submit', function (evento) {
  evento.preventDefault();
  mostrarConsulta();
});

['fecha-desde', 'fecha-hasta', 'agrupacion'].forEach(id => {
  document.getElementById(id).addEventListener('change', mostrarConsulta);
});

document.getElementById('limpiar-filtro').addEventListener('click', function () {
  document.getElementById('fecha-desde').value = '';
  document.getElementById('fecha-hasta').value = '';
  document.getElementById('agrupacion').value = 'dia';
  mostrarConsulta();
});

document.getElementById('imprimir-reportes').addEventListener('click', function () {
  window.print();
});

mostrarConsulta();
