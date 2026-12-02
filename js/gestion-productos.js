
const formularioProducto = document.getElementById('form-producto');

let idEditado = null;
let imagenSeleccionada = '';
let lecturaImagen = 0;

const campoImagen = document.getElementById('imagen');
const vistaImagen = document.getElementById('vista-imagen');
const guardarProducto = formularioProducto.querySelector('[type="submit"]');


// Mostrar la vista previa de la imagen
function mostrarVistaImagen(imagen) {

    vistaImagen.hidden = !imagen;

    if (imagen) {
        vistaImagen.src = imagenProducto({ imagen });
    } else {
        vistaImagen.removeAttribute('src');
    }

}


// Reiniciar el campo de imagen
function reiniciarImagen(imagen = '') {

    lecturaImagen++;
    campoImagen.value = '';
    imagenSeleccionada = imagen;
    guardarProducto.disabled = false;

    mostrarVistaImagen(imagen);

}


// Seleccionar una imagen desde la computadora
campoImagen.addEventListener('change', () => {

    const turno = ++lecturaImagen;
    const archivo = campoImagen.files[0];

    guardarProducto.disabled = false;

    if (!archivo) {
        return;
    }

    // Validar el formato y tamaño de la imagen
    if (
        !['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) ||
        archivo.size > 150 * 1024
    ) {
        campoImagen.value = '';

        return avisar('Selecciona una imagen JPG, PNG o WEBP de máximo 150 KB.');
    }

    guardarProducto.disabled = true;

    const lector = new FileReader();

    lector.onload = () => {

        if (turno !== lecturaImagen) {
            return;
        }

        const prueba = new Image();

        prueba.onload = () => {

            if (turno !== lecturaImagen) {
                return;
            }

            imagenSeleccionada = lector.result;

            mostrarVistaImagen(imagenSeleccionada);

            guardarProducto.disabled = false;

        };

        prueba.onerror = lector.onerror;
        prueba.src = lector.result;

    };

    // Mostrar un mensaje si no se puede leer la imagen
    lector.onerror = () => {

        if (turno !== lecturaImagen) {
            return;
        }

        campoImagen.value = '';
        guardarProducto.disabled = false;

        avisar('No se pudo leer la imagen.');

    };

    lector.readAsDataURL(archivo);

});


// Verificar los permisos del usuario
function permisoProductos() {

    return verificarAcceso(['Administrador', 'Vendedor']);

}


// Limpiar los campos del formulario
function limpiarFormularioProducto() {

    idEditado = null;

    formularioProducto.reset();

    reiniciarImagen();

    document.getElementById('titulo-formulario').textContent = 'Registrar producto';

}


// Mostrar los productos registrados
function mostrarGestionProductos() {

    const cuerpo = document.getElementById('lista-productos');

    cuerpo.replaceChildren();

    // Mostrar la cantidad de productos con stock bajo
    document.getElementById('stock-bajo').textContent =
        'Productos activos con stock bajo (5 o menos): ' +
        productosStockBajo().length;

    obtenerProductos().forEach(p => {

        const fila = document.createElement('tr');
        const celdaImagen = document.createElement('td');
        const img = document.createElement('img');

        img.src = imagenProducto(p);
        img.alt = p.nombre;

        img.addEventListener('error', () => {
            img.src = new URL('sin-imagen.jpg', rutaImagenes).href;
        }, { once: true });

        celdaImagen.append(img);
        fila.append(celdaImagen);

        // Informacion de cada producto
        [
            p.nombre,
            p.categoria,
            dinero(p.precio),
            p.stock,
            p.proveedor,
            p.activo ? 'Activo' : 'Inactivo'
        ].forEach(v => {
            fila.append(crearTexto('td', v));
        });

        // Botones para editar y cambiar el estado
        const acciones = document.createElement('td');

        acciones.append(
            crearBotonProducto('Editar', () => editarProducto(p)),
            crearBotonProducto(
                p.activo ? 'Dar de baja' : 'Reactivar',
                () => cambiarEstadoProducto(p.id)
            )
        );

        // Boton para eliminar productos (solo administrador)
        if (obtenerSesion()?.rol === 'Administrador') {

            acciones.append(
                crearBotonProducto(
                    'Eliminar',
                    () => eliminarProductoInventario(p.id)
                )
            );

        }

        fila.append(acciones);
        cuerpo.append(fila);

    });

}


// Editar la informacion de un producto
function editarProducto(p) {

    if (!permisoProductos()) {
        return;
    }

    idEditado = p.id;

    // Cargar los datos del producto en el formulario
    [
        'nombre',
        'descripcion',
        'precio',
        'stock',
        'categoria',
        'proveedor'
    ].forEach(c => {
        formularioProducto.elements[c].value = p[c];
    });

    reiniciarImagen(p.imagen || '');

    document.getElementById('titulo-formulario').textContent = 'Editar producto';

    formularioProducto.elements.nombre.focus();

}


// Dar de baja o reactivar un producto
function cambiarEstadoProducto(id) {

    if (!permisoProductos()) {
        return;
    }

    const lista = obtenerProductos();
    const p = lista.find(item => item.id === id);

    if (!p || !confirm(p.activo
        ? '¿Dar de baja este producto?'
        : '¿Reactivar este producto?')) {
        return;
    }

    p.activo = !p.activo;

    if (!guardarDatos(claveProductos, lista)) {
        return;
    }

    // Registrar el cambio en la bitacora
    const registrado = registrarActividadProducto(
        p.activo ? 'Reactivación' : 'Baja',
        p
    );

    mostrarGestionProductos();

    avisar(
        registrado
            ? 'Estado actualizado.'
            : 'Estado actualizado, pero no se guardó la bitácora.'
    );

}


// Eliminar definitivamente un producto
function eliminarProductoInventario(id) {

    // Verificar que el usuario sea administrador
    if (!verificarAcceso(['Administrador'])) {
        return;
    }

    const lista = obtenerProductos();
    const p = lista.find(item => item.id === id);

    if (!p) {
        return;
    }

    // Solicitar confirmacion antes de eliminar
    if (!confirm(
        '¿Deseas eliminar definitivamente el producto "' +
        p.nombre +
        '"? Esta acción no se puede deshacer.'
    )) {
        return;
    }

    // Eliminar el producto de la lista
    const nuevaLista = lista.filter(item => item.id !== id);

    // Guardar los cambios en LocalStorage
    if (!guardarDatos(claveProductos, nuevaLista)) {
        return;
    }

    // Registrar la eliminacion en la bitacora
    const registrado = registrarActividadProducto(
        'Eliminación',
        p
    );

    // Limpiar el formulario si se estaba editando ese producto
    if (idEditado === id) {
        limpiarFormularioProducto();
    }

    // Actualizar la tabla de productos
    mostrarGestionProductos();

    avisar(
        registrado
            ? 'Producto eliminado correctamente.'
            : 'Producto eliminado, pero no se guardó la bitácora.'
    );

}


// Registrar o modificar un producto
if (permisoProductos()) {

    formularioProducto.addEventListener('submit', e => {

        e.preventDefault();

        if (guardarProducto.disabled || !permisoProductos()) {
            return;
        }

        const datos = new FormData(formularioProducto);
        const lista = obtenerProductos();
        const anterior = lista.find(p => p.id === idEditado);

        if (idEditado !== null && !anterior) {
            return avisar('El producto ya no existe.');
        }

        // Crear el producto o conservar su identificador
        const p = {
            id: anterior?.id || crypto.randomUUID(),
            activo: anterior?.activo ?? true
        };

        // Obtener los datos ingresados en el formulario
        [
            'nombre',
            'descripcion',
            'categoria',
            'proveedor'
        ].forEach(c => {
            p[c] = String(datos.get(c)).trim();
        });

        p.imagen = imagenSeleccionada;
        p.precio = Number(datos.get('precio'));
        p.stock = Number(datos.get('stock'));

        // Validar los datos del producto
        if (
            !p.nombre ||
            !p.descripcion ||
            !p.proveedor ||
            !categoriasProductos.includes(p.categoria) ||
            !Number.isFinite(p.precio) ||
            p.precio <= 0 ||
            !Number.isSafeInteger(p.stock) ||
            p.stock < 0
        ) {
            return avisar('Revisa los datos ingresados.');
        }

        // Actualizar un producto existente o agregar uno nuevo
        if (anterior) {
            lista[lista.indexOf(anterior)] = p;
        } else {
            lista.push(p);
        }

        // Guardar los cambios en LocalStorage
        if (!guardarDatos(claveProductos, lista)) {
            return;
        }

        // Registrar la actividad realizada
        const registrado = registrarActividadProducto(
            anterior
                ? (anterior.stock !== p.stock
                    ? 'Modificación y cambio de stock'
                    : 'Modificación')
                : 'Alta',
            p
        );

        limpiarFormularioProducto();
        mostrarGestionProductos();

        avisar(
            registrado
                ? 'Producto guardado.'
                : 'Producto guardado, pero no se guardó la bitácora.'
        );

    });

    // Boton para cancelar el registro o la edicion
    document.getElementById('cancelar').addEventListener(
        'click',
        limpiarFormularioProducto
    );

    mostrarGestionProductos();

}
