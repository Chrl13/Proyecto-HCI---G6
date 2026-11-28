// Permitir el acceso a todos los administradores
const sesionColaborador = obtenerSesion();

if (!sesionColaborador ||
    !sesionActiva() ||
    sesionColaborador.rol !== roles.ADMINISTRADOR) {
    window.location.replace('gestion-usuarios.html');
}


// Elementos del formulario de colaboradores
const formularioColaborador = document.getElementById('formulario-colaborador');
const cedula = document.getElementById('cedula');
const nombre = document.getElementById('nombre');
const apellidos = document.getElementById('apellidos');
const correo = document.getElementById('correo');
const telefono = document.getElementById('telefono');
const direccion = document.getElementById('direccion');
const rol = document.getElementById('rol');
const contrasena = document.getElementById('contrasena');
const confirmarContrasena = document.getElementById('confirmar-contrasena');
const botonRegistrarColaborador = document.getElementById('registrar-colaborador');

// Habilitar el boton cuando los campos esten completos
function actualizarBotonColaborador() {
    botonRegistrarColaborador.disabled = !formularioColaborador.checkValidity();
}

formularioColaborador.addEventListener('input', actualizarBotonColaborador);
formularioColaborador.addEventListener('change', actualizarBotonColaborador);
actualizarBotonColaborador();

// Limpiar los errores al modificar los campos
formularioColaborador.addEventListener('input', function (evento) {
    quitarError(evento.target);
    avisar('');
});


// Validar los datos del nuevo colaborador
function validarColaborador() {
    // Verificar que el usuario sea administrador
    const sesionActual = obtenerSesion();

    if (!sesionActual ||
        !sesionActiva() ||
        sesionActual.rol !== roles.ADMINISTRADOR) {
        avisar('No tienes permiso para registrar colaboradores.');
        return false;
    }

    if (!validarContrasena(contrasena.value)) {
        marcarError(contrasena);
        avisar('La contraseña debe contener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.');
        return false;
    }

    if (contrasena.value !== confirmarContrasena.value) {
        marcarError(confirmarContrasena);
        avisar('Las contraseñas no coinciden.');
        return false;
    }

    if (usuarios.some(usuario => usuario.cedula === cedula.value.trim())) {
        marcarError(cedula);
        avisar('La cédula ingresada ya se encuentra registrada.');
        return false;
    }

    if (usuarios.some(usuario => usuario.correo.toLowerCase() === correo.value.trim().toLowerCase())) {
        marcarError(correo);
        avisar('El correo electrónico ya se encuentra registrado.');
        return false;
    }

    if (![roles.ADMINISTRADOR, roles.VENDEDOR].includes(rol.value)) {
        marcarError(rol);
        avisar('Selecciona un rol válido.');
        return false;
    }

    return true;
}


// Registrar un nuevo administrador o vendedor
async function registrarColaborador() {
    const nuevoUsuario = {
        id: generarId(usuarios),
        cedula: cedula.value.trim(),
        nombre: nombre.value.trim(),
        apellidos: apellidos.value.trim(),
        correo: correo.value.trim().toLowerCase(),
        telefono: telefono.value.trim(),
        direccion: direccion.value.trim(),
        contrasenaHash: await generarHash(contrasena.value),
        rol: rol.value,
        administradorPrincipal: false,
        activo: true
    };

    const usuariosActualizados = [...usuarios, nuevoUsuario];

    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return false;
    }

    usuarios = usuariosActualizados;
    return true;
}


// Procesar el registro del colaborador
formularioColaborador.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    botonRegistrarColaborador.disabled = true;

    try {
        await inicializacionUsuarios;

        // Verificar que un administrador siga conectado
        const sesionActual = obtenerSesion();

        if (!sesionActiva() ||
            !sesionActual ||
            sesionActual.rol !== roles.ADMINISTRADOR) {
            avisar('No tienes permiso para registrar colaboradores.');
            return;
        }

        // Validar los datos antes de registrar
        if (!validarColaborador()) {
            return;
        }

        // Guardar el nuevo colaborador
        if (await registrarColaborador()) {
            registrarActividad('Registró colaborador', rol.value + ' · ' + correo.value.trim().toLowerCase());
            formularioColaborador.reset();
            avisar('El colaborador se registró correctamente.');
        }

    } catch (error) {
        avisar('Ocurrió un error durante el registro.');
    } finally {
        actualizarBotonColaborador();
    }
});
