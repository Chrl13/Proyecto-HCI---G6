// Obtener los elementos del formulario
const formularioLogin = document.getElementById('formulario-login');

const correo = document.getElementById('correo');
const contrasena = document.getElementById('contrasena');

const botonIniciarSesion = document.getElementById('iniciar-sesion');

// Habilitar el boton cuando el formulario sea valido
function actualizarBotonLogin() {
    botonIniciarSesion.disabled = !formularioLogin.checkValidity();
}

// Detectar cambios en los campos del formulario
formularioLogin.addEventListener('input', actualizarBotonLogin);

actualizarBotonLogin();

// Quitar el error cuando el usuario modifica un campo
formularioLogin.addEventListener('input', function (evento) {
    quitarError(evento.target);
    avisar('');
});

// Comprobar las credenciales del usuario
async function autenticarUsuario() {

    const correoIngresado = correo.value.trim().toLowerCase();

    const usuario = usuarios.find(
        usuario => usuario.correo.toLowerCase() === correoIngresado
    );

    if (!usuario) {
        marcarError(correo);
        avisar('El correo electrónico no se encuentra registrado.');

        registrarIntentoLogin(correoIngresado, null, false, 'Correo no registrado');

        return null;
    }

    const hashIngresado = await generarHash(contrasena.value);

    if (usuario.contrasenaHash !== hashIngresado) {
        marcarError(contrasena);
        avisar('La contraseña ingresada es incorrecta.');

        registrarIntentoLogin(correoIngresado, usuario.id, false, 'Contraseña incorrecta');

        return null;
    }

    if (!usuario.activo) {
        avisar('La cuenta se encuentra deshabilitada.');

        registrarIntentoLogin(correoIngresado, usuario.id, false, 'Cuenta deshabilitada');

        return null;
    }

    registrarIntentoLogin(correoIngresado, usuario.id, true, 'Inicio de sesión exitoso');

    return usuario;
}

// Procesar el formulario de inicio de sesion
formularioLogin.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    botonIniciarSesion.disabled = true;

    try {
        await inicializacionUsuarios;

        const usuario = await autenticarUsuario();

        if (!usuario) {
            return;
        }

        if (!iniciarSesion(usuario)) {
            return;
        }

        registrarBitacora(
            'Inicio de sesión',
            'El usuario inició sesión correctamente.',
            usuario
        );

        redirigirUsuario(usuario);

    } catch (error) {
        avisar('Ocurrió un error al iniciar sesión.');

    } finally {
        actualizarBotonLogin();
    }
});