// Fuente provisional compartida del inventario.
const claveProductos = 'bellasbotique_productos';
const categoriasProductos = ['Ropa', 'Calzado', 'Accesorios'];
function obtenerProductos() {
  if (localStorage.getItem(claveProductos) === null) {
    const iniciales = [
      ['blusa','Blusa roja',8500,20,'Ropa','blusa.jpg'],
      ['sandalias','Sandalias beige',12000,12,'Calzado','sandalias.jpg'],
      ['bolso','Bolso pequeño',6500,4,'Accesorios','bolso.jpg'],
      ['sueter','Suéter de Lana',14500,8,'Ropa','sueterdelanamujer.jpg'],
      ['vestido','Vestido cuello V',10500,15,'Ropa','vestidoblancoazul.jpg']
    ].map(([id,nombre,precio,stock,categoria,imagen]) => ({id,nombre,precio,stock,categoria,imagen,descripcion:nombre,proveedor:'Proveedor de ejemplo',activo:true}));
    if (!guardarDatos(claveProductos,iniciales)) return iniciales;
  }
  return leerDatos(claveProductos);
}
function productosStockBajo(limite = 5) {
  return obtenerProductos().filter(p => p.activo && p.stock <= limite);
}
function imagenProducto(p) {
  if (/^data:image\/(jpeg|png|webp);base64,/.test(p.imagen || '')) return p.imagen;
  return new URL(p.imagen || 'sin-imagen.jpg', rutaImagenes).href;
}
function registrarActividadProducto(accion,p) {
  bitacora = leerDatos(claveBitacora);
  return registrarActividad(accion + ' de producto', p.nombre + ' · ID: ' + p.id + ' · Stock: ' + p.stock);
}
function crearBotonProducto(texto, accion) {
  const boton = crearTexto('button', texto, 'secundario');
  boton.type = 'button';
  boton.addEventListener('click', accion);
  return boton;
}
