// Boton para registrar colaboradores
const botonRegistrarColaborador = document.getElementById('registrar-colaborador');
const sesion = obtenerSesion();

// Permitir registrar colaboradores a los administradores
if (sesion && sesion.rol === roles.ADMINISTRADOR && sesionActiva()) {
    botonRegistrarColaborador.addEventListener('click', function () {
        window.location.href = 'registro-colaborador.html';
    });
} else {
    botonRegistrarColaborador.hidden = true;
}

// Mostrar los usuarios registrados en la tabla
const listaUsuarios = document.getElementById('lista-usuarios');
const buscarUsuario = document.getElementById('buscar-usuario');
const filtroRol = document.getElementById('filtro-rol');


// Mostrar los usuarios segun la busqueda y el rol
function mostrarUsuarios() {
    listaUsuarios.replaceChildren();

    const busqueda = buscarUsuario.value.trim().toLowerCase();
    const rolSeleccionado = filtroRol.value;

    const usuariosFiltrados = usuarios.filter(usuario => {
        const nombreCompleto = (usuario.nombre + ' ' + usuario.apellidos).toLowerCase();

        const coincideBusqueda =
            nombreCompleto.includes(busqueda) ||
            usuario.cedula.includes(busqueda) ||
            usuario.correo.toLowerCase().includes(busqueda);

        const coincideRol =
            rolSeleccionado === '' || usuario.rol === rolSeleccionado;

        return coincideBusqueda && coincideRol;
    });

    usuariosFiltrados.forEach(usuario => {
        const fila = document.createElement('tr');

        // Crear los botones de acciones
        const celdaAcciones = document.createElement('td');

        const botonEditar = document.createElement('button');
        botonEditar.type = 'button';
        botonEditar.textContent = 'Editar';
        botonEditar.className = 'boton-editar';
        botonEditar.addEventListener('click', function () {
            editarUsuario(usuario.id);
        });

        const botonEstado = document.createElement('button');
        botonEstado.type = 'button';
        botonEstado.textContent = usuario.activo ? 'Desactivar' : 'Activar';
        botonEstado.className = usuario.activo
            ? 'boton-estado boton-desactivar'
            : 'boton-estado boton-activar';
        botonEstado.addEventListener('click', function () {
            cambiarEstadoUsuario(usuario.id);
        });

        // Proteger la cuenta del administrador principal
        if (usuario.administradorPrincipal === true) {
            botonEstado.disabled = true;

            if (sesion && sesion.administradorPrincipal !== true) {
                botonEditar.disabled = true;
            }
        }

        celdaAcciones.append(botonEditar, botonEstado);

        // Agregar los datos a la fila
        fila.append(
            crearTexto('td', usuario.id),
            crearTexto('td', usuario.nombre + ' ' + usuario.apellidos),
            crearTexto('td', usuario.correo),
            crearTexto('td', usuario.rol),
            crearTexto('td', usuario.activo ? 'Activo' : 'Inactivo'),
            celdaAcciones
        );

        listaUsuarios.appendChild(fila);
    });

    if (usuariosFiltrados.length === 0) {
        const fila = document.createElement('tr');
        const celda = crearTexto('td', 'No se encontraron usuarios.');
        celda.colSpan = 6;
        fila.appendChild(celda);
        listaUsuarios.appendChild(fila);
    }
}


// Activar o desactivar un usuario
function cambiarEstadoUsuario(idUsuario) {
    const sesionActual = obtenerSesion();

    if (!sesionActiva() || !sesionActual || sesionActual.rol !== roles.ADMINISTRADOR) {
        avisar('No tienes permiso para modificar usuarios.');
        return;
    }

    const usuario = usuarios.find(elemento => elemento.id === idUsuario);

    if (!usuario) {
        avisar('No se encontró el usuario.');
        return;
    }

    // Evitar cambios en el estado del administrador principal
    if (usuario.administradorPrincipal === true) {
        avisar('No se puede cambiar el estado del administrador principal.');
        return;
    }

    // Evitar que el administrador desactive su propia cuenta
    if (usuario.id === sesionActual.id) {
        avisar('No puedes desactivar tu propia cuenta.');
        return;
    }

    const usuariosActualizados = usuarios.map(elemento => {
        if (elemento.id === idUsuario) {
            return { ...elemento, activo: !elemento.activo };
        }
        return elemento;
    });

    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return;
    }

    usuarios = usuariosActualizados;
    registrarActividad('Cambió estado de usuario',
        usuario.nombre + ' ' + usuario.apellidos + ' → ' + (usuario.activo ? 'Inactivo' : 'Activo'));
    mostrarUsuarios();
    avisar('El estado del usuario se actualizó correctamente.');
}


buscarUsuario.addEventListener('input', mostrarUsuarios);
filtroRol.addEventListener('change', mostrarUsuarios);
inicializacionUsuarios.then(mostrarUsuarios);


// Elementos del formulario de edicion
const seccionEditarUsuario = document.getElementById('seccion-editar-usuario');
const formularioEditarUsuario = document.getElementById('formulario-editar-usuario');
const botonCancelarEdicion = document.getElementById('cancelar-edicion');

// Mostrar los datos del usuario seleccionado
function editarUsuario(idUsuario) {
    const usuario = usuarios.find(elemento => elemento.id === idUsuario);

    if (!usuario) {
        avisar('No se encontró el usuario.');
        return;
    }

    // Evitar que otros administradores editen la cuenta principal
    const sesionActual = obtenerSesion();

    if (!sesionActual ||
        !sesionActiva() ||
        sesionActual.rol !== roles.ADMINISTRADOR) {
        avisar('No tienes permiso para modificar usuarios.');
        return;
    }

    if (usuario.administradorPrincipal === true &&
        sesionActual.administradorPrincipal !== true) {
        avisar('No puedes modificar la cuenta del administrador principal.');
        return;
    }

    document.getElementById('editar-id').value = usuario.id;
    document.getElementById('editar-cedula').value = usuario.cedula;
    document.getElementById('editar-nombre').value = usuario.nombre;
    document.getElementById('editar-apellidos').value = usuario.apellidos;
    document.getElementById('editar-correo').value = usuario.correo;
    document.getElementById('editar-telefono').value = usuario.telefono;
    document.getElementById('editar-direccion').value = usuario.direccion;
    document.getElementById('editar-rol').value = usuario.rol;

    // Proteger el rol del administrador principal
    document.getElementById('editar-rol').disabled = usuario.administradorPrincipal === true;

    seccionEditarUsuario.hidden = false;
    seccionEditarUsuario.scrollIntoView({ behavior: 'smooth' });
}

// Cerrar el formulario de edicion
botonCancelarEdicion.addEventListener('click', function () {
    seccionEditarUsuario.hidden = true;
    formularioEditarUsuario.reset();
    avisar('');
});


// Guardar los cambios del usuario
formularioEditarUsuario.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const sesionActual = obtenerSesion();

    if (!sesionActiva() || !sesionActual || sesionActual.rol !== roles.ADMINISTRADOR) {
        avisar('No tienes permiso para modificar usuarios.');
        return;
    }

    const idUsuario = Number(document.getElementById('editar-id').value);
    const usuario = usuarios.find(elemento => elemento.id === idUsuario);

    if (!usuario) {
        avisar('No se encontró el usuario.');
        return;
    }

    // Evitar guardar cambios en la cuenta principal desde otro administrador
    if (usuario.administradorPrincipal === true &&
        sesionActual.administradorPrincipal !== true) {
        avisar('No puedes modificar la cuenta del administrador principal.');
        return;
    }

    const cedulaNueva = document.getElementById('editar-cedula').value.trim();
    const correoNuevo = document.getElementById('editar-correo').value.trim().toLowerCase();
    const rolNuevo = document.getElementById('editar-rol').value;

    // Verificar que la cedula no pertenezca a otro usuario
    if (usuarios.some(elemento => elemento.id !== idUsuario && elemento.cedula === cedulaNueva)) {
        avisar('La cédula ingresada ya se encuentra registrada.');
        return;
    }

    // Verificar que el correo no pertenezca a otro usuario
    if (usuarios.some(elemento => elemento.id !== idUsuario && elemento.correo.toLowerCase() === correoNuevo)) {
        avisar('El correo electrónico ya se encuentra registrado.');
        return;
    }

    // Validar el rol seleccionado
    if (![roles.ADMINISTRADOR, roles.VENDEDOR, roles.CLIENTE].includes(rolNuevo)) {
        avisar('Selecciona un rol válido.');
        return;
    }

    // Evitar modificar el rol del administrador principal
    const rolFinal = usuario.administradorPrincipal === true ? usuario.rol : rolNuevo;

    // Evitar que el administrador cambie su propio rol
    if (usuario.id === sesionActual.id && rolFinal !== usuario.rol) {
        avisar('No puedes modificar tu propio rol.');
        return;
    }

    const usuariosActualizados = usuarios.map(elemento => {
        if (elemento.id === idUsuario) {
            return {
                ...elemento,
                cedula: cedulaNueva,
                nombre: document.getElementById('editar-nombre').value.trim(),
                apellidos: document.getElementById('editar-apellidos').value.trim(),
                correo: correoNuevo,
                telefono: document.getElementById('editar-telefono').value.trim(),
                direccion: document.getElementById('editar-direccion').value.trim(),
                rol: rolFinal
            };
        }
        return elemento;
    });

    // Mantener la relacion con la lista de clientes
    const eraCliente = usuario.rol === roles.CLIENTE;
    const seraCliente = rolFinal === roles.CLIENTE;
    let clientesActualizados = clientes;

    if (!eraCliente && seraCliente) {
        clientesActualizados = [
            ...clientes,
            {
                id: generarId(clientes),
                idUsuario: idUsuario,
                fechaRegistro: new Date().toISOString()
            }
        ];
    } else if (eraCliente && !seraCliente) {
        clientesActualizados = clientes.filter(cliente => cliente.idUsuario !== idUsuario);
    }

    // Guardar los cambios
    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return;
    }

    if (clientesActualizados !== clientes && !guardarDatos(claveClientes, clientesActualizados)) {
        guardarDatos(claveUsuarios, usuarios);
        avisar('No se pudieron guardar todos los cambios.');
        return;
    }

    usuarios = usuariosActualizados;
    clientes = clientesActualizados;
    registrarActividad('Editó usuario',
        usuario.nombre + ' ' + usuario.apellidos + ' · Rol: ' + rolFinal);

    seccionEditarUsuario.hidden = true;
    formularioEditarUsuario.reset();
    mostrarUsuarios();
    avisar('Los datos del usuario se actualizaron correctamente.');
});
