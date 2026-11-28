// Clave para almacenar la sesion del usuario
const claveSesion = 'bellasbotique_usuario_actual';

// Tiempo maximo de inactividad
const tiempoInactividad = 5 * 60 * 1000;

// Ruta de la carpeta de paginas
const rutaPaginas = new URL('../paginas/', document.currentScript.src);

// Guardar la sesion del usuario
function iniciarSesion(usuario) {

    const sesion = {
        id: usuario.id,
        cedula: usuario.cedula,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        telefono: usuario.telefono,
        direccion: usuario.direccion,
        rol: usuario.rol,
        administradorPrincipal: usuario.administradorPrincipal,
        inicioSesion: Date.now(),
        ultimaActividad: Date.now()
    };

    return guardarDatos(claveSesion, sesion);
}

// Consultar la sesion actual del usuario
function obtenerSesion() {
    try {
        return JSON.parse(localStorage.getItem(claveSesion));
    } catch {
        return null;
    }
}

// Comprobar si existe una sesion activa
function sesionActiva() {
    const sesion = obtenerSesion();

    if (!sesion) {
        return false;
    }

    return Date.now() - sesion.ultimaActividad < tiempoInactividad;
}

// Cerrar la sesion del usuario
function cerrarSesion() {
    const sesion = obtenerSesion();

    if (sesion) {
        registrarActividad('Cerró sesión', sesion.nombre + ' ' + sesion.apellidos);
    }

    localStorage.removeItem(claveSesion);
    delete window.usuarioActual;
}

// Redirigir al usuario segun su rol
function redirigirUsuario(usuario) {
    switch (usuario.rol) {
        case roles.CLIENTE:
            window.location.href = new URL('catalogo.html', rutaPaginas);
            break;

        case roles.ADMINISTRADOR:
            window.location.href = new URL('gestion-usuarios.html', rutaPaginas);
            break;

        case roles.VENDEDOR:
            window.location.href = new URL('ventas.html', rutaPaginas);
            break;

        default:
            cerrarSesion();
            avisar('El usuario no tiene un rol válido.');
    }
}

// Verificar la sesion y los permisos de acceso
function verificarAcceso(rolesPermitidos) {
    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        cerrarSesion();
        window.location.replace(new URL('login.html', rutaPaginas));
        return false;
    }

    if (!rolesPermitidos.includes(sesion.rol)) {
        redirigirUsuario(sesion);
        return false;
    }

    return true;
}

// Verificar los roles permitidos en la pagina
function verificarAccesoPagina() {
    const rolesPermitidos = document.body.dataset.roles;

    if (rolesPermitidos) {
        verificarAcceso(rolesPermitidos.split(','));
    }
}

// Ocultar las opciones que no corresponden al rol
function mostrarOpcionesPorRol() {
    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        return;
    }

    const opciones = document.querySelectorAll('nav [data-roles]');

    opciones.forEach(opcion => {
        const rolesPermitidos = opcion.dataset.roles.split(',');

        if (!rolesPermitidos.includes(sesion.rol)) {
            opcion.hidden = true;
        }
    });
}

// Mostrar los datos del usuario conectado
function mostrarUsuarioConectado() {
    const sesion = obtenerSesion();

    if (!document.body.dataset.roles || !sesion || !sesionActiva()) {
        return;
    }

    const encabezado = document.querySelector('header');

    if (!encabezado) {
        return;
    }

    const contenedor = document.createElement('div');
    contenedor.className = 'usuario-conectado';

    const nombre = document.createElement('span');
    nombre.textContent = sesion.nombre + ' ' + sesion.apellidos;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton-cerrar-sesion';
    boton.textContent = 'Cerrar sesión';

    boton.addEventListener('click', function() {
        cerrarSesion();
        window.location.replace(new URL('login.html', rutaPaginas));
    });

    contenedor.append(nombre, boton);
    encabezado.prepend(contenedor);
}

// Actualizar la ultima actividad del usuario
function actualizarActividad() {
    const sesion = obtenerSesion();

    if (!sesion || !sesionActiva()) {
        return;
    }

    sesion.ultimaActividad = Date.now();

    guardarDatos(claveSesion, sesion);
}

// Controlar el tiempo de inactividad del usuario
function controlarInactividad() {
    if (!document.body.dataset.roles || !sesionActiva()) {
        return;
    }

    const eventos = [
        'mousemove',
        'click',
        'keydown',
        'scroll',
        'touchstart'
    ];

    eventos.forEach(evento => {
        document.addEventListener(evento, actualizarActividad);
    });

    setInterval(function() {
        if (!sesionActiva()) {
            cerrarSesion();

            window.location.replace(
                new URL('login.html', rutaPaginas)
            );
        }
    }, 1000);
}

function registrarVisitaPagina() {
    if (!document.body.dataset.roles || !sesionActiva()) {
        return;
    }

    const sesion = obtenerSesion();
    const permitidos = document.body.dataset.roles.split(',');

    if (!permitidos.includes(sesion.rol)) {
        return;
    }

    const pagina = location.pathname.split('/').pop();
    const titulo = document.title.replace('BellasBotique — ', '') || pagina;
    registrarActividad('Visitó ' + titulo);
}

verificarAccesoPagina();
mostrarOpcionesPorRol();
mostrarUsuarioConectado();
controlarInactividad();
registrarVisitaPagina();