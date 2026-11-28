function detalleVisible(registro) {
  if (registro.accion && registro.accion.startsWith('Visitó ')) {
    return '';
  }
  return registro.detalle || '';
}

function mostrarBitacora() {
  const sesion = obtenerSesion();

  if (!sesion || sesion.rol !== 'Administrador' || !sesionActiva()) {
    avisar('Solo el administrador puede consultar la bitácora.');
    return;
  }

  const lista = document.getElementById('lista-bitacora');
  const busqueda = document.getElementById('buscar-actividad').value.trim().toLowerCase();
  const registros = bitacora.slice().reverse().filter(registro => {
    const texto = [registro.nombre, registro.rol, registro.accion, detalleVisible(registro)]
      .join(' ')
      .toLowerCase();
    return texto.includes(busqueda);
  });

  document.getElementById('resumen-bitacora').textContent =
    registros.length + ' registro(s) de actividad';

  lista.replaceChildren();

  if (!registros.length) {
    const fila = document.createElement('tr');
    const celda = crearTexto('td', 'No hay actividades que coincidan con la búsqueda.');
    celda.colSpan = 5;
    fila.append(celda);
    lista.append(fila);
    return;
  }

  registros.forEach(registro => {
    const fila = document.createElement('tr');
    fila.append(
      crearTexto('td', fechaLegible(registro.fecha)),
      crearTexto('td', registro.nombre),
      crearTexto('td', registro.rol),
      crearTexto('td', registro.accion),
      crearTexto('td', detalleVisible(registro))
    );
    lista.append(fila);
  });
}

document.getElementById('buscar-actividad').addEventListener('input', mostrarBitacora);
mostrarBitacora();
