
// Clave para almacenar los registros de la bitacora
const claveBitacora = 'bellasbotique_bitacora';

// Registrar una accion realizada en el sistema
function registrarBitacora(accion, detalle, usuario = null) {
    const registros = leerDatos(claveBitacora);

    const sesion = usuario || obtenerSesion();

    const registro = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2, 9),
        fecha: new Date().toLocaleString('es-CR'),
        usuario: sesion
            ? sesion.nombre + ' ' + sesion.apellidos
            : 'No identificado',
        correo: sesion ? sesion.correo : '',
        accion: accion,
        detalle: detalle
    };

    registros.push(registro);

    return guardarDatos(claveBitacora, registros);
}

// Mostrar los registros almacenados en la bitacora
function mostrarBitacora() {
    const listaBitacora = document.getElementById('lista-bitacora');
    const mensajeBitacora = document.getElementById('mensaje-bitacora');

    // Ejecutar solamente en la pagina de bitacora
    if (!listaBitacora || !mensajeBitacora) {
        return;
    }

    // Consultar los registros guardados
    const registros = leerDatos(claveBitacora);

    // Limpiar la tabla antes de mostrar los datos
    listaBitacora.innerHTML = '';

    // Comprobar si existen actividades registradas
    if (registros.length === 0) {
        mensajeBitacora.textContent = 'No hay actividades registradas.';
        return;
    }

    mensajeBitacora.textContent = '';

    // Mostrar primero las actividades mas recientes
    registros.reverse().forEach(registro => {

        const fila = document.createElement('tr');

        const fecha = document.createElement('td');
        fecha.textContent = registro.fecha;

        const usuario = document.createElement('td');
        usuario.textContent = registro.usuario;

        const accion = document.createElement('td');
        accion.textContent = registro.accion;

        const detalle = document.createElement('td');
        detalle.textContent = registro.detalle;

        // Agregar los datos a la fila
        fila.append(fecha, usuario, accion, detalle);

        // Agregar la fila a la tabla
        listaBitacora.appendChild(fila);
    });
}

// Cargar los registros cuando la pagina este lista
document.addEventListener('DOMContentLoaded', mostrarBitacora);
