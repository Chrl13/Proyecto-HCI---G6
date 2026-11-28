function crearBoton(texto, accion, etiqueta = texto) {
  const boton = crearTexto('button', texto, 'secundario');
  boton.type = 'button';
  boton.setAttribute('aria-label', etiqueta);
  boton.addEventListener('click', accion);
  return boton;
}


function agregarAlCarrito(producto) {
  if (!producto || producto.id == null || !String(producto.nombre || '').trim() ||
      !Number.isFinite(producto.precio) || producto.precio < 0) {
    avisar('El producto necesita id, nombre y un precio numérico válido.');
    return;
  }
  const existente = carrito.find(item => item.id === String(producto.id));
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ id: String(producto.id), nombre: String(producto.nombre),
      precio: redondear(producto.precio), imagen: producto.imagen ? new URL(producto.imagen, document.baseURI).href : new URL('sin-imagen.jpg', rutaImagenes).href, cantidad: 1 });
  }
  guardarDatos(claveCarrito, carrito);
  registrarInicioCarrito();
  if (document.getElementById('carrito')) mostrarCarrito();
  avisar('Producto agregado al carrito.');
}
window.agregarAlCarrito = agregarAlCarrito;

function cambiarCantidad(id, cambio) {
  const producto = carrito.find(item => item.id === id);
  if (!producto) return;
  producto.cantidad += cambio;
  if (producto.cantidad <= 0) carrito = carrito.filter(item => item.id !== id);
  guardarDatos(claveCarrito, carrito);
  actualizarFechaCarrito();
  mostrarCarrito();
}

function eliminarProducto(id) {
  carrito = carrito.filter(item => item.id !== id);
  guardarDatos(claveCarrito, carrito);
  actualizarFechaCarrito();
  mostrarCarrito();
}

function actualizarFechaCarrito() {
  if (carrito.length) {
    registrarInicioCarrito();
  } else {
    limpiarFechaCarrito();
  }
}

function mostrarCarrito() {
  const contenedor = document.getElementById('carrito');
  contenedor.replaceChildren();
  if (!carrito.length) contenedor.append(crearTexto('p', 'Tu carrito está vacío. Agrega un producto para comenzar.'));
  carrito.forEach(producto => {
    const fila = crearTexto('div', '', 'fila');
    const imagen = document.createElement('img');
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;
    const detalle = crearTexto('div', '', 'detalle');
    detalle.append(crearTexto('strong', producto.nombre), crearTexto('p', dinero(producto.precio) + ' por unidad'),
      crearTexto('p', 'Importe: ' + dinero(producto.precio * producto.cantidad)));
    const controles = crearTexto('div', '', 'controles');
    controles.append(
      crearBoton('−', () => cambiarCantidad(producto.id, -1), 'Disminuir cantidad de ' + producto.nombre),
      crearTexto('span', producto.cantidad),
      crearBoton('+', () => cambiarCantidad(producto.id, 1), 'Aumentar cantidad de ' + producto.nombre),
      crearBoton('Eliminar', () => eliminarProducto(producto.id), 'Eliminar ' + producto.nombre));
    fila.append(imagen, detalle, controles);
    contenedor.append(fila);
  });
  const totales = calcularTotales(carrito);
  document.getElementById('subtotal').textContent = dinero(totales.subtotal);
  const continuar = document.getElementById('continuar');
  continuar.disabled = carrito.length === 0;
}

// Solo se ejecuta esta parte cuando se está en la página del carrito.
if (document.getElementById('carrito')) {
  const productosEjemplo = [
    { id: 'blusa', nombre: 'Blusa roja', precio: 8500, imagen: new URL('blusa.jpg', rutaImagenes).href },
    { id: 'sandalias', nombre: 'Sandalias beige', precio: 12000, imagen: new URL('sandalias.jpg', rutaImagenes).href },
    { id: 'bolso', nombre: 'Bolso pequeño', precio: 6500, imagen: new URL('bolso.jpg', rutaImagenes).href },
    { id: 'sueter', nombre: 'Suéter de Lana', precio: 14500, imagen: new URL('sueterdelanamujer.jpg', rutaImagenes).href },
    { id: 'vestido', nombre: 'Vestido cuello V', precio: 10500, imagen: new URL('vestidoblancoazul.jpg', rutaImagenes).href }
  ];

  productosEjemplo.forEach(producto => {
    const tarjeta = crearTexto('div', '', 'producto');
    const imagen = document.createElement('img');
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;
    tarjeta.append(imagen, crearTexto('h3', producto.nombre), crearTexto('p', dinero(producto.precio)),
      crearBoton('Agregar al carrito', () => agregarAlCarrito(producto)));
    document.getElementById('productos').append(tarjeta);
  });

  document.getElementById('continuar').addEventListener('click', () => {
    window.location.href = 'paginas/pago.html';
  });
  actualizarFechaCarrito();
  mostrarCarrito();
}
