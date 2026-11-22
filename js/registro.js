// Obtener los elementos del formulario
const formularioRegistro = document.getElementById('formulario-registro');

const cedula = document.getElementById('cedula');
const nombre = document.getElementById('nombre');
const apellidos = document.getElementById('apellidos');
const correo = document.getElementById('correo');
const telefono = document.getElementById('telefono');
const direccion = document.getElementById('direccion');
const contrasena = document.getElementById('contrasena');
const confirmarContrasena = document.getElementById('confirmar-contrasena');

const botonRegistrar = document.getElementById('registrar');

// Habilitar el boton cuando el formulario sea valido
function actualizarBotonRegistro() {
    botonRegistrar.disabled = !formularioRegistro.checkValidity();
}

// Detectar cambios en los campos del formulario
formularioRegistro.addEventListener('input', actualizarBotonRegistro);

actualizarBotonRegistro();

// Validar los datos ingresados en el formulario
function validarRegistro() {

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

    return true;
}

// Quitar el error cuando el usuario modifica un campo
formularioRegistro.addEventListener('input', function(evento) {
    quitarError(evento.target);
    avisar('');
});

// Registrar un nuevo cliente
async function registrarCliente() {

    const nuevoUsuario = {
        id: generarId(usuarios),
        cedula: cedula.value.trim(),
        nombre: nombre.value.trim(),
        apellidos: apellidos.value.trim(),
        correo: correo.value.trim().toLowerCase(),
        telefono: telefono.value.trim(),
        direccion: direccion.value.trim(),
        contrasenaHash: await generarHash(contrasena.value),
        rol: roles.CLIENTE,
        administradorPrincipal: false,
        activo: true
    };

    const nuevoCliente = {
        id: generarId(clientes),
        idUsuario: nuevoUsuario.id,
        fechaRegistro: new Date().toISOString()
    };

    const usuariosActualizados = [...usuarios, nuevoUsuario];
    const clientesActualizados = [...clientes, nuevoCliente];

    // Guardar los datos del usuario
    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return false;
    }

    // Guardar los datos del cliente
    if (!guardarDatos(claveClientes, clientesActualizados)) {
        guardarDatos(claveUsuarios, usuarios);
        return false;
    }

    usuarios = usuariosActualizados;
    clientes = clientesActualizados;

    return true;
}

// Procesar el formulario de registro
formularioRegistro.addEventListener('submit', async function(evento) {
    evento.preventDefault();

    botonRegistrar.disabled = true;

    try {
        await inicializacionUsuarios;

        if (!validarRegistro()) {
            return;
        }

        if (await registrarCliente()) {
            formularioRegistro.reset();
            avisar('El registro se realizó correctamente.');
        }

    } catch (error) {
        avisar('Ocurrió un error durante el registro.');

    } finally {
        actualizarBotonRegistro();
    }
});



