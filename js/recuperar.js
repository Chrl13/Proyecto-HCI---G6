// Elementos del formulario de recuperacion
const formularioRecuperar = document.getElementById('formulario-recuperar');
const correo = document.getElementById('correo');
const botonRecuperar = document.getElementById('recuperar');

// Habilitar el boton cuando el formulario sea valido
function actualizarBotonRecuperar() {
    botonRecuperar.disabled = !formularioRecuperar.checkValidity();
}

formularioRecuperar.addEventListener('input', actualizarBotonRecuperar);

actualizarBotonRecuperar();

// Limpiar los errores al modificar el correo
formularioRecuperar.addEventListener('input', function(evento) {
    quitarError(evento.target);
    avisar('');
    document.getElementById('correo-simulado').hidden = true;
});

// Recuperar la contrasena del usuario
async function recuperarContrasena() {
    const correoIngresado = correo.value.trim().toLowerCase();

    const usuario = usuarios.find(usuario =>
        usuario.correo.toLowerCase() === correoIngresado
    );

    if (!usuario) {
        marcarError(correo);
        avisar('El correo electrónico no se encuentra registrado.');
        return null;
    }

    if (!usuario.activo) {
        avisar('La cuenta se encuentra deshabilitada.');
        return null;
    }

    const nuevaContrasena = generarContrasena();
    const nuevoHash = await generarHash(nuevaContrasena);

    const usuariosActualizados = usuarios.map(elemento => {
        if (elemento.id === usuario.id) {
            return {
                ...elemento,
                contrasenaHash: nuevoHash
            };
        }

        return elemento;
    });

    if (!guardarDatos(claveUsuarios, usuariosActualizados)) {
        return null;
    }

    usuarios = usuariosActualizados;

    return {
        correo: usuario.correo,
        nombre: usuario.nombre,
        contrasena: nuevaContrasena
    };
}

// Mostrar el correo electronico simulado
function mostrarCorreoSimulado(resultado) {
    const contenedor = document.getElementById('correo-simulado');

    contenedor.replaceChildren();

    contenedor.append(
        crearTexto('h3', 'Correo electrónico simulado'),
        crearTexto('p', 'De: BellasBotique'),
        crearTexto('p', 'Para: ' + resultado.correo),
        crearTexto('p', 'Asunto: Recuperación de contraseña'),
        crearTexto('hr', ''),
        crearTexto('p', 'Hola, ' + resultado.nombre + ':'),
        crearTexto('p', 'Hemos recibido tu solicitud de recuperación de contraseña.'),
        crearTexto('p', 'Tu nueva contraseña es:'),
        crearTexto('p', resultado.contrasena, 'contrasena-generada'),
        crearTexto('p', 'Ya puedes iniciar sesión utilizando tu nueva contraseña.'),
        crearTexto('p', 'Saludos, equipo de BellasBotique.'),
        crearTexto('hr', ''),
        crearTexto('small', 'Este correo es una simulación. No se ha realizado ningún envío real.')
    );

    contenedor.hidden = false;
}

// Procesar la solicitud de recuperacion
formularioRecuperar.addEventListener('submit', async function(evento) {
    evento.preventDefault();

    botonRecuperar.disabled = true;

    try {
        await inicializacionUsuarios;

        const resultado = await recuperarContrasena();

        if (!resultado) {
            return;
        }

        formularioRecuperar.reset();

        avisar('La contraseña se actualizó correctamente.');

        mostrarCorreoSimulado(resultado);

    } catch (error) {
        avisar('Ocurrió un error al recuperar la contraseña.');
    } finally {
        actualizarBotonRecuperar();
    }
});