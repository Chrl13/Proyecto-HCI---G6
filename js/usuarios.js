// Claves para guardar los datos de usuarios y clientes
const claveUsuarios = 'bellasbotique_usuarios';
const claveClientes = 'bellasbotique_clientes';
const claveIntentosLogin = 'bellasbotique_intentos_login';

// Roles disponibles en el sistema
const roles = {
    ADMINISTRADOR: 'Administrador',
    VENDEDOR: 'Vendedor',
    CLIENTE: 'Cliente'
};

// Consultar los datos almacenados
let usuarios = leerDatos(claveUsuarios);
let clientes = leerDatos(claveClientes);
let intentosLogin = leerDatos(claveIntentosLogin);

// Generar un ID para cada nuevo registro
function generarId(lista) {
    if (lista.length === 0) {
        return 1;
    }

    return Math.max(...lista.map(elemento => elemento.id)) + 1;
}

// Comprobar que la contrasena cumpla los requisitos
function validarContrasena(contrasena) {
    return contrasena.length >= 8 &&
           /[A-Z]/.test(contrasena) &&
           /[a-z]/.test(contrasena) &&
           /[0-9]/.test(contrasena) &&
           /[^A-Za-z0-9\s]/.test(contrasena);
}

// Generar una contrasena aleatoria
function generarContrasena() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
    let contrasena;

    do {
        contrasena = '';

        const valores = crypto.getRandomValues(new Uint32Array(12));

        for (let i = 0; i < valores.length; i++) {
            contrasena += caracteres[valores[i] % caracteres.length];
        }

    } while (!validarContrasena(contrasena));

    return contrasena;
}

// Generar el hash de la contrasena
async function generarHash(contrasena) {
    const datos = new TextEncoder().encode(contrasena);
    const hash = await crypto.subtle.digest('SHA-256', datos);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('');
}

// Crear el administrador principal del sistema
async function crearAdministradorPrincipal() {

    const existeAdministrador = usuarios.some(
        usuario => usuario.administradorPrincipal === true
    );

    if (existeAdministrador) {
        return;
    }

    const administrador = {
        id: generarId(usuarios),
        cedula: '000000001',
        nombre: 'Administrador',
        apellidos: 'Principal',
        correo: 'admin@bellasbotique.example',
        telefono: '00000000',
        direccion: 'Direccion de prueba',
        contrasenaHash: await generarHash('Admin123*'),
        rol: roles.ADMINISTRADOR,
        administradorPrincipal: true,
        activo: true
    };

    const usuariosActualizados = [...usuarios, administrador];

    if (guardarDatos(claveUsuarios, usuariosActualizados)) {
        usuarios = usuariosActualizados;
    }
}

// Inicializar los usuarios del sistema
const inicializacionUsuarios = crearAdministradorPrincipal();

// Marcar un campo con error
function marcarError(campo) {
    campo.classList.add('campo-error');
    campo.setAttribute('aria-invalid', 'true');
}

// Quitar el error de un campo
function quitarError(campo) {
    campo.classList.remove('campo-error');
    campo.removeAttribute('aria-invalid');
}

// Registrar los intentos de inicio de sesion
function registrarIntentoLogin(correo, idUsuario, exitoso, motivo) {

    const intento = {
        id: generarId(intentosLogin),
        idUsuario: idUsuario,
        correo: correo,
        fecha: new Date().toISOString(),
        exitoso: exitoso,
        motivo: motivo
    };

    const intentosActualizados = [...intentosLogin, intento];

    if (guardarDatos(claveIntentosLogin, intentosActualizados)) {
        intentosLogin = intentosActualizados;
    }
}

