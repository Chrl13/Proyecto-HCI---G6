const formularioProducto = document.getElementById('form-producto');
let idEditado = null;
function permisoProductos() { return verificarAcceso(['Administrador','Vendedor']); }
function limpiarFormularioProducto() {
  idEditado = null; formularioProducto.reset();
  document.getElementById('titulo-formulario').textContent = 'Registrar producto';
}
function mostrarGestionProductos() {
  const cuerpo = document.getElementById('lista-productos');
  cuerpo.replaceChildren();
  document.getElementById('stock-bajo').textContent = 'Productos activos con stock bajo (5 o menos): '+productosStockBajo().length;
  obtenerProductos().forEach(p => {
    const fila = document.createElement('tr');
    const celdaImagen = document.createElement('td');
    const img = document.createElement('img'); img.src = imagenProducto(p); img.alt = p.nombre;
    img.addEventListener('error',()=>{img.src = new URL('sin-imagen.jpg',rutaImagenes).href;},{once:true});
    celdaImagen.append(img); fila.append(celdaImagen);
    [p.nombre,p.categoria,dinero(p.precio),p.stock,p.proveedor,p.activo?'Activo':'Inactivo'].forEach(v=>fila.append(crearTexto('td',v)));
    const acciones = document.createElement('td');
    acciones.append(crearBotonProducto('Editar',()=>editarProducto(p)),crearBotonProducto(p.activo?'Dar de baja':'Reactivar',()=>cambiarEstadoProducto(p.id)));
    fila.append(acciones); cuerpo.append(fila);
  });
}
function editarProducto(p) {
  if (!permisoProductos()) return;
  idEditado = p.id;
  ['nombre','descripcion','precio','stock','categoria','proveedor','imagen'].forEach(c=>formularioProducto.elements[c].value=p[c]);
  document.getElementById('titulo-formulario').textContent='Editar producto';
  formularioProducto.elements.nombre.focus();
}
function cambiarEstadoProducto(id) {
  if (!permisoProductos()) return;
  const lista = obtenerProductos(); const p = lista.find(item=>item.id===id);
  if (!p || !confirm(p.activo?'¿Dar de baja este producto?':'¿Reactivar este producto?')) return;
  p.activo = !p.activo;
  if (!guardarDatos(claveProductos,lista)) return;
  const registrado = registrarActividadProducto(p.activo?'Reactivación':'Baja',p);
  mostrarGestionProductos(); avisar(registrado?'Estado actualizado.':'Estado actualizado, pero no se guardó la bitácora.');
}
if (permisoProductos()) {
  formularioProducto.addEventListener('submit',e=>{
    e.preventDefault(); if (!permisoProductos()) return;
    const datos = new FormData(formularioProducto);
    const lista = obtenerProductos(); const anterior = lista.find(p=>p.id===idEditado);
    if (idEditado !== null && !anterior) return avisar('El producto ya no existe.');
    const p = {id:anterior?.id || crypto.randomUUID(),activo:anterior?.activo ?? true};
    ['nombre','descripcion','categoria','proveedor','imagen'].forEach(c=>p[c]=String(datos.get(c)).trim());
    p.precio=Number(datos.get('precio')); p.stock=Number(datos.get('stock'));
    if (!p.nombre || !p.descripcion || !p.proveedor || !categoriasProductos.includes(p.categoria) || !Number.isFinite(p.precio) || p.precio<=0 || !Number.isSafeInteger(p.stock) || p.stock<0 || (p.imagen && (!/^[\w.-]+$/.test(p.imagen)||p.imagen==='..'))) return avisar('Revisa los datos ingresados.');
    if (anterior) lista[lista.indexOf(anterior)]=p; else lista.push(p);
    if (!guardarDatos(claveProductos,lista)) return;
    const registrado=registrarActividadProducto(anterior?(anterior.stock !== p.stock ? 'Modificación y cambio de stock' : 'Modificación'):'Alta',p);
    limpiarFormularioProducto(); mostrarGestionProductos(); avisar(registrado?'Producto guardado.':'Producto guardado, pero no se guardó la bitácora.');
  });
  document.getElementById('cancelar').addEventListener('click',limpiarFormularioProducto);
  mostrarGestionProductos();
}
