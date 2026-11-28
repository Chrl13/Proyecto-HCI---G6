const claveEncuestasSoporte = 'bellasbotique_soporte_encuestas';
const claveSugerenciasSoporte = 'bellasbotique_soporte_sugerencias';
const claveMensajesSoporte = 'bellasbotique_soporte_mensajes';

function inicializarSoporte() {

    const sesionSoporte = obtenerSesion();

    if (!sesionSoporte || !sesionActiva()) {
        avisar('Inicia sesión para utilizar el módulo de soporte.');
        return;
    }

    if (![roles.CLIENTE, roles.VENDEDOR, roles.ADMINISTRADOR].includes(sesionSoporte.rol)) {
        avisar('No tienes permiso para acceder a este módulo.');
        return;
    }

    const esCliente = sesionSoporte.rol === roles.CLIENTE;
    const esVendedor = sesionSoporte.rol === roles.VENDEDOR;
    const esAdministrador = sesionSoporte.rol === roles.ADMINISTRADOR;
    const nombreSoporte = sesionSoporte.nombre + ' ' + sesionSoporte.apellidos;

    let encuestasSoporte = leerDatos(claveEncuestasSoporte);
    let sugerenciasSoporte = leerDatos(claveSugerenciasSoporte);
    let mensajesSoporte = leerDatos(claveMensajesSoporte);
    let conversacionVendedorActiva = null;

    const seccionEncuesta = document.getElementById('seccion-encuesta');
    const seccionSugerencias = document.getElementById('seccion-sugerencias');
    const seccionSugerenciasRecibidas = document.getElementById('seccion-sugerencias-recibidas');
    const seccionEncuestasRecibidas = document.getElementById('seccion-encuestas-recibidas');
    const seccionChat = document.getElementById('seccion-chat');
    const panelChatCliente = document.getElementById('panel-chat-cliente');
    const panelChatVendedor = document.getElementById('panel-chat-vendedor');

    function establecerVisible(elemento, visible) {
        elemento.hidden = !visible;
    }

    establecerVisible(seccionEncuesta, esCliente);
    establecerVisible(seccionSugerencias, esCliente);
    establecerVisible(seccionSugerenciasRecibidas, esAdministrador);
    establecerVisible(seccionEncuestasRecibidas, esAdministrador || esVendedor);
    establecerVisible(seccionChat, esCliente || esVendedor);
    establecerVisible(panelChatCliente, esCliente);
    establecerVisible(panelChatVendedor, esVendedor);

    function fechaLegible(fecha) {
        const objeto = new Date(fecha);
        return isNaN(objeto.getTime()) ? '' : objeto.toLocaleString('es-CR');
    }

    function crearTarjeta(titulo, lineas) {
        const articulo = crearTexto('article', '', 'tarjeta');
        articulo.appendChild(crearTexto('h3', titulo));

        lineas.forEach(linea => {
            articulo.appendChild(crearTexto('p', linea));
        });

        return articulo;
    }

    const formularioEncuesta = document.getElementById('formulario-encuesta');
    const resumenEncuesta = document.getElementById('resumen-encuesta');

    function mostrarResumenEncuesta() {
        resumenEncuesta.replaceChildren();

        const propias = encuestasSoporte.filter(
            encuesta => encuesta.idUsuario === sesionSoporte.id
        );

        if (propias.length === 0) {
            resumenEncuesta.appendChild(crearTexto('p', 'Aún no has enviado una encuesta.', 'nota'));
            return;
        }

        const ultima = propias[propias.length - 1];

        resumenEncuesta.appendChild(crearTexto('h3', 'Tu última opinión'));
        resumenEncuesta.appendChild(crearTexto('p', 'Puntuación: ' + ultima.puntuacion + ' / 5'));
        resumenEncuesta.appendChild(crearTexto('p', 'Comentarios: ' + ultima.comentarios));
        resumenEncuesta.appendChild(crearTexto('p', 'Fecha: ' + fechaLegible(ultima.fecha), 'nota'));
    }

    formularioEncuesta.addEventListener('submit', function (evento) {
        evento.preventDefault();

        if (!esCliente) {
            avisar('Solo los clientes pueden enviar la encuesta.');
            return;
        }

        const seleccion = document.querySelector('input[name="puntuacion"]:checked');
        const comentariosField = document.getElementById('comentarios-encuesta');
        const comentarios = comentariosField.value.trim();

        if (!seleccion || ![1, 2, 3, 4, 5].includes(Number(seleccion.value)) || !comentarios) {
            avisar('Selecciona una puntuación y escribe tus comentarios.');
            return;
        }

        const registro = {
            id: generarId(encuestasSoporte),
            idUsuario: sesionSoporte.id,
            nombre: nombreSoporte,
            puntuacion: Number(seleccion.value),
            comentarios: comentarios,
            fecha: new Date().toISOString()
        };

        const actualizadas = [...encuestasSoporte, registro];

        if (!guardarDatos(claveEncuestasSoporte, actualizadas)) {
            return;
        }

        encuestasSoporte = actualizadas;
        registrarActividad('Envió encuesta de satisfacción', 'Puntuación: ' + registro.puntuacion);
        formularioEncuesta.reset();
        mostrarResumenEncuesta();
        avisar('¡Gracias! Tu opinión se guardó correctamente.');
    });

    mostrarResumenEncuesta();

    const listaEncuestasRecibidas = document.getElementById('lista-encuestas-recibidas');

    function mostrarEncuestasRecibidas() {
        listaEncuestasRecibidas.replaceChildren();

        if (encuestasSoporte.length === 0) {
            listaEncuestasRecibidas.appendChild(
                crearTexto('p', 'No hay encuestas registradas.', 'nota')
            );
            return;
        }

        const totalPuntuaciones = encuestasSoporte.reduce(
            (suma, encuesta) => suma + Number(encuesta.puntuacion), 0
        );
        const promedio = Math.round((totalPuntuaciones / encuestasSoporte.length) * 10) / 10;

        listaEncuestasRecibidas.appendChild(crearTexto(
            'p',
            'Promedio: ' + promedio + ' / 5 · ' + encuestasSoporte.length + ' opiniones',
            'nota'
        ));

        encuestasSoporte.slice().reverse().forEach(encuesta => {
            listaEncuestasRecibidas.appendChild(crearTarjeta('Puntuación: ' + encuesta.puntuacion + ' / 5', [
                'Cliente: ' + encuesta.nombre,
                encuesta.comentarios,
                'Fecha: ' + fechaLegible(encuesta.fecha)
            ]));
        });
    }

    const formularioSugerencia = document.getElementById('formulario-sugerencia');
    const sugerenciasEnviadas = document.getElementById('sugerencias-enviadas');
    const listaSugerenciasRecibidas = document.getElementById('lista-sugerencias-recibidas');

    function mostrarSugerencias() {
        if (esCliente) {
            sugerenciasEnviadas.replaceChildren();

            const propias = sugerenciasSoporte.filter(
                sugerencia => sugerencia.idUsuario === sesionSoporte.id
            );

            if (propias.length === 0) {
                sugerenciasEnviadas.appendChild(
                    crearTexto('p', 'Aún no has enviado sugerencias.', 'nota')
                );
            } else {
                propias.slice().reverse().forEach(sugerencia => {
                    sugerenciasEnviadas.appendChild(crearTarjeta(sugerencia.asunto, [
                        sugerencia.mensaje,
                        'Enviada: ' + fechaLegible(sugerencia.fecha)
                    ]));
                });
            }
        }

        if (esAdministrador) {
            listaSugerenciasRecibidas.replaceChildren();

            if (sugerenciasSoporte.length === 0) {
                listaSugerenciasRecibidas.appendChild(
                    crearTexto('p', 'No hay sugerencias registradas.', 'nota')
                );
            } else {
                sugerenciasSoporte.slice().reverse().forEach(sugerencia => {
                    listaSugerenciasRecibidas.appendChild(crearTarjeta(sugerencia.asunto, [
                        'De: ' + sugerencia.nombre,
                        sugerencia.mensaje,
                        'Fecha: ' + fechaLegible(sugerencia.fecha)
                    ]));
                });
            }
        }
    }

    formularioSugerencia.addEventListener('submit', function (evento) {
        evento.preventDefault();

        if (!esCliente) {
            avisar('Solo los clientes pueden enviar sugerencias.');
            return;
        }

        const asunto = document.getElementById('asunto-sugerencia').value.trim();
        const mensaje = document.getElementById('mensaje-sugerencia').value.trim();

        if (!asunto || !mensaje) {
            avisar('Completa el asunto y el mensaje de tu sugerencia.');
            return;
        }

        const registro = {
            id: generarId(sugerenciasSoporte),
            idUsuario: sesionSoporte.id,
            nombre: nombreSoporte,
            destinatario: roles.ADMINISTRADOR,
            asunto: asunto,
            mensaje: mensaje,
            fecha: new Date().toISOString()
        };

        const actualizadas = [...sugerenciasSoporte, registro];

        if (!guardarDatos(claveSugerenciasSoporte, actualizadas)) {
            return;
        }

        sugerenciasSoporte = actualizadas;
        registrarActividad('Envió sugerencia', registro.asunto);
        formularioSugerencia.reset();
        mostrarSugerencias();
        avisar('Tu sugerencia fue enviada a la administración.');
    });

    mostrarSugerencias();
    mostrarEncuestasRecibidas();

    const mensajesCliente = document.getElementById('mensajes-cliente');
    const mensajesVendedor = document.getElementById('mensajes-vendedor');
    const listaConversaciones = document.getElementById('lista-conversaciones');
    const formularioChatCliente = document.getElementById('formulario-chat-cliente');
    const formularioChatVendedor = document.getElementById('formulario-chat-vendedor');

    function compararMensajes(a, b) {
        return new Date(a.fecha).getTime() - new Date(b.fecha).getTime() || a.id - b.id;
    }

    function pintarMensajes(contenedor, lista) {
        contenedor.replaceChildren();

        if (lista.length === 0) {
            contenedor.appendChild(
                crearTexto('p', 'Aún no hay mensajes en esta conversación.', 'nota')
            );
            return;
        }

        lista.forEach(mensaje => {
            const clase = mensaje.rolRemitente === sesionSoporte.rol
                ? 'mensaje mensaje-propio'
                : 'mensaje';
            const articulo = crearTexto('article', '', clase);
            const cabecera = crearTexto('div', '', 'mensaje-cabecera');

            cabecera.appendChild(crearTexto('strong', mensaje.nombreRemitente));
            cabecera.appendChild(crearTexto('span', fechaLegible(mensaje.fecha)));

            articulo.appendChild(cabecera);
            articulo.appendChild(crearTexto('p', mensaje.texto));
            contenedor.appendChild(articulo);
        });
    }

    function mensajesDeConversacion(idConversacion) {
        return mensajesSoporte
            .filter(mensaje => Number(mensaje.idConversacion) === idConversacion)
            .sort(compararMensajes);
    }

    function actualizarChatCliente() {
        pintarMensajes(mensajesCliente, mensajesDeConversacion(sesionSoporte.id));
    }

    function actualizarConversacionesVendedor() {
        listaConversaciones.replaceChildren();

        const ids = [];

        mensajesSoporte.forEach(mensaje => {
            const id = Number(mensaje.idConversacion);

            if (!Number.isNaN(id) && !ids.includes(id)) {
                ids.push(id);
            }
        });

        if (ids.length === 0) {
            const opcion = document.createElement('option');
            opcion.value = '';
            opcion.textContent = 'No hay consultas registradas';
            listaConversaciones.appendChild(opcion);
            listaConversaciones.disabled = true;
            conversacionVendedorActiva = null;
            pintarMensajes(mensajesVendedor, []);
            return;
        }

        ids.forEach(id => {
            const consulta = mensajesSoporte.find(
                mensaje => Number(mensaje.idConversacion) === id &&
                    mensaje.rolRemitente === roles.CLIENTE
            );
            const nombreCliente = consulta ? consulta.nombreRemitente : 'Cliente #' + id;
            const opcion = document.createElement('option');
            opcion.value = String(id);
            opcion.textContent = nombreCliente + ' · #' + id;
            listaConversaciones.appendChild(opcion);
        });

        listaConversaciones.disabled = false;

        if (!ids.includes(conversacionVendedorActiva)) {
            conversacionVendedorActiva = ids[ids.length - 1];
        }

        listaConversaciones.value = String(conversacionVendedorActiva);
        pintarMensajes(mensajesVendedor, mensajesDeConversacion(conversacionVendedorActiva));
    }

    function guardarMensaje(idConversacion, texto) {
        const registro = {
            id: generarId(mensajesSoporte),
            idConversacion: idConversacion,
            idRemitente: sesionSoporte.id,
            nombreRemitente: nombreSoporte,
            rolRemitente: sesionSoporte.rol,
            texto: texto,
            fecha: new Date().toISOString()
        };

        const actualizados = [...mensajesSoporte, registro];

        if (!guardarDatos(claveMensajesSoporte, actualizados)) {
            return false;
        }

        mensajesSoporte = actualizados;
        registrarActividad('Envió mensaje de soporte', 'Conversación #' + idConversacion);
        return true;
    }

    formularioChatCliente.addEventListener('submit', function (evento) {
        evento.preventDefault();

        if (!esCliente) {
            avisar('Solo los clientes pueden enviar consultas.');
            return;
        }

        const campo = document.getElementById('texto-chat-cliente');
        const texto = campo.value.trim();

        if (!texto) {
            avisar('Escribe una consulta antes de enviarla.');
            return;
        }

        if (guardarMensaje(sesionSoporte.id, texto)) {
            campo.value = '';
            actualizarChatCliente();
            avisar('Tu consulta fue enviada.');
        }
    });

    formularioChatVendedor.addEventListener('submit', function (evento) {
        evento.preventDefault();

        if (!esVendedor) {
            avisar('Solo los vendedores pueden responder consultas.');
            return;
        }

        if (!conversacionVendedorActiva) {
            avisar('Selecciona una consulta para responder.');
            return;
        }

        const campo = document.getElementById('texto-chat-vendedor');
        const texto = campo.value.trim();

        if (!texto) {
            avisar('Escribe una respuesta antes de enviarla.');
            return;
        }

        if (guardarMensaje(conversacionVendedorActiva, texto)) {
            campo.value = '';
            actualizarConversacionesVendedor();
            avisar('Tu respuesta fue enviada.');
        }
    });

    listaConversaciones.addEventListener('change', function () {
        conversacionVendedorActiva = Number(listaConversaciones.value);
        pintarMensajes(mensajesVendedor, mensajesDeConversacion(conversacionVendedorActiva));
    });

    if (esCliente) {
        actualizarChatCliente();
    }

    if (esVendedor) {
        actualizarConversacionesVendedor();
    }
}

inicializarSoporte();
