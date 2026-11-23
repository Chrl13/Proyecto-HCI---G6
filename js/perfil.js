
// Elementos del formulario de perfil
const formularioPerfil = document.getElementById('formulario-perfil');
const perfilCedula = document.getElementById('perfil-cedula');
const perfilCorreo = document.getElementById('perfil-correo');
const perfilNombre = document.getElementById('perfil-nombre');
const perfilApellidos = document.getElementById('perfil-apellidos');
const perfilTelefono = document.getElementById('perfil-telefono');
const perfilDireccion = document.getElementById('perfil-direccion');

// Mostrar los datos del usuario conectado
async function cargarPerfil() {
    await inicializacionUsuarios;

    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        avisar('Debes iniciar sesión para consultar tu perfil.');
        return;
    }

    const usuario = usuarios.find(elemento => elemento.id === sesion.id);

    if (!usuario) {
        avisar('No se encontró la información del usuario.');
        return;
    }

    perfilCedula.value = usuario.cedula;
    perfilCorreo.value = usuario.correo;
    perfilNombre.value = usuario.nombre;
    perfilApellidos.value = usuario.apellidos;
    perfilTelefono.value = usuario.telefono;
    perfilDireccion.value = usuario.direccion;
}

cargarPerfil();


// Guardar los cambios de informacion personal
formularioPerfil.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        avisar('Tu sesión ha expirado. Inicia sesión nuevamente.');
        return;
    }

    const usuario = usuarios.find(elemento => elemento.id === sesion.id);

    if (!usuario || usuario.activo === false) {
        avisar('No se encontró una cuenta activa.');
        return;
    }

    // Actualizar solamente los datos permitidos
    const usuariosActualizados = usuarios.map(elemento => {
        if (elemento.id === sesion.id) {
            return {
                ...elemento,
                nombre: perfilNombre.value.trim(),
                apellidos: perfilApellidos.value.trim(),
                telefono: perfilTelefono.value.trim(),
                direccion: perfilDireccion.value.trim()
            };
        }

        return elemento;
    });

    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return;
    }

    usuarios = usuariosActualizados;

    // Actualizar los datos de la sesion
    const usuarioActualizado = usuarios.find(elemento => elemento.id === sesion.id);

    const sesionActualizada = {
        ...sesion,
        nombre: usuarioActualizado.nombre,
        apellidos: usuarioActualizado.apellidos,
        telefono: usuarioActualizado.telefono,
        direccion: usuarioActualizado.direccion
    };

    if (!guardarDatos(claveSesion, sesionActualizada)) {
        avisar('Los datos se actualizaron, pero no se pudo actualizar la sesión.');
        return;
    }

    // Actualizar el nombre del encabezado sin recargar la pagina
    const nombreEncabezado = document.querySelector('.usuario-conectado span');

    if (nombreEncabezado) {
        nombreEncabezado.textContent =
            usuarioActualizado.nombre + ' ' + usuarioActualizado.apellidos;
    }

    // Mostrar los datos guardados en el formulario
    perfilNombre.value = usuarioActualizado.nombre;
    perfilApellidos.value = usuarioActualizado.apellidos;
    perfilTelefono.value = usuarioActualizado.telefono;
    perfilDireccion.value = usuarioActualizado.direccion;

    avisar('Tu información personal se actualizó correctamente.');
});

// Volver a la pagina correspondiente segun el rol
const enlaceVolverPerfil = document.getElementById('volver-perfil');

enlaceVolverPerfil.addEventListener('click', function (evento) {
    evento.preventDefault();

    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        window.location.href = 'login.html';
        return;
    }

    redirigirUsuario(sesion);
});