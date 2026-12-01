function mostrarCatalogo() {
  const contenedor = document.getElementById('productos');
  const categoria = document.getElementById('filtro').value;
  contenedor.replaceChildren();
  const lista = obtenerProductos().filter(p => p.activo && (!categoria || p.categoria === categoria));
  if (!lista.length) contenedor.append(crearTexto('p','No hay productos en esta categoría.'));
  lista.forEach(p => {
    const tarjeta = crearTexto('article','','producto');
    const imagen = document.createElement('img');
    imagen.src = imagenProducto(p); imagen.alt = p.nombre;
    imagen.addEventListener('error', () => { imagen.src = new URL('sin-imagen.jpg',rutaImagenes).href; }, {once:true});
    const boton = crearBoton('Agregar al carrito', () => {
      if (!verificarAcceso(['Cliente'])) return;
      const actual = obtenerProductos().find(item => item.id === p.id);
      carrito = leerDatos(claveCarrito);
      const cantidad = carrito.find(item => item.id === String(p.id))?.cantidad || 0;
      if (!actual?.activo || cantidad >= actual.stock) return avisar('No hay suficiente stock disponible.');
      agregarAlCarrito({...actual,imagen:imagenProducto(actual)});
    });
    boton.disabled = p.stock === 0;
    tarjeta.append(imagen,crearTexto('h3',p.nombre),crearTexto('p',p.descripcion),crearTexto('p',dinero(p.precio)),crearTexto('p',p.categoria+' · '+p.proveedor),crearTexto('p',p.stock ? 'Disponibles: '+p.stock : 'Agotado'),boton);
    contenedor.append(tarjeta);
  });
}
if (verificarAcceso(['Cliente'])) {
  document.getElementById('filtro').addEventListener('change',mostrarCatalogo);
  mostrarCatalogo();
  window.addEventListener('storage',e => {if(e.key === claveProductos) mostrarCatalogo();});
}
