let carrito = [];

function mostrarAlerta(elementoId, mensaje, tipo = 'success') {
  const alerta = document.getElementById(elementoId);
  if (!alerta) return;
  alerta.className = `alert alert-${tipo}`;
  alerta.textContent = mensaje;
}

function ocultarAlerta(elementoId) {
  const alerta = document.getElementById(elementoId);
  if (!alerta) return;
  alerta.className = 'alert d-none';
  alerta.textContent = '';
}

function inicializarInicio() {
  const sesion = obtenerSesionActiva();
  if (sesion && document.getElementById('form-login')) {
    window.location.href = 'dashboard.html';
    return;
  }

  cargarCatalogoApi();

  const btnRecargar = document.getElementById('btn-recargar-api');
  if (btnRecargar) {
    btnRecargar.addEventListener('click', cargarCatalogoApi);
  }

  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      ocultarAlerta('login-alerta');

      const usuario = document.getElementById('login-usuario').value.trim();
      const password = document.getElementById('login-password').value.trim();

      if (!usuario || !password) {
        mostrarAlerta('login-alerta', 'Completa ambos campos para iniciar sesión.', 'warning');
        return;
      }

      const sesionCreada = iniciarSesion(usuario, password);
      if (!sesionCreada) {
        mostrarAlerta('login-alerta', 'Usuario o contraseña incorrectos.', 'danger');
        return;
      }

      window.location.href = 'dashboard.html';
    });
  }
}

function renderizarTablaAdmin(filtro = '') {
  const tbody = document.querySelector('#tabla-productos-admin tbody');
  if (!tbody) return;

  const texto = filtro.trim().toLowerCase();
  const productos = obtenerProductos().filter(p =>
    p.nombre.toLowerCase().includes(texto) ||
    p.categoria.toLowerCase().includes(texto)
  );

  tbody.innerHTML = '';

  if (productos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary py-3">No hay productos que coincidan.</td></tr>';
    return;
  }

  productos.forEach(prod => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="fw-semibold">${prod.nombre}</td>
      <td><span class="badge text-bg-light border">${prod.categoria}</span></td>
      <td>$${Number(prod.precio).toFixed(2)}</td>
      <td>${prod.stock} uds.</td>
      <td class="text-end">
        <button type="button" class="btn btn-outline-primary btn-sm me-1 btn-editar-prod" data-id="${prod.id}">Editar</button>
        <button type="button" class="btn btn-outline-danger btn-sm btn-eliminar-prod" data-id="${prod.id}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.btn-editar-prod').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-id'));
      cargarProductoEnFormulario(id);
    });
  });

  document.querySelectorAll('.btn-eliminar-prod').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-id'));
      eliminarProducto(id);
    });
  });
}

function cargarProductoEnFormulario(id) {
  const prod = obtenerProductos().find(p => p.id === id);
  if (!prod) return;

  document.getElementById('producto-id').value = prod.id;
  document.getElementById('producto-nombre').value = prod.nombre;
  document.getElementById('producto-categoria').value = prod.categoria;
  document.getElementById('producto-precio').value = prod.precio;
  document.getElementById('producto-stock').value = prod.stock;

  document.getElementById('titulo-form-producto').textContent = 'Editar Bebida';
  document.getElementById('btn-guardar-producto').textContent = 'Actualizar Producto';
  document.getElementById('btn-cancelar-edicion').classList.remove('d-none');
}

function limpiarFormularioProducto() {
  document.getElementById('form-producto').reset();
  document.getElementById('producto-id').value = '';
  document.getElementById('titulo-form-producto').textContent = 'Agregar Bebida al Menú';
  document.getElementById('btn-guardar-producto').textContent = 'Guardar Producto';
  document.getElementById('btn-cancelar-edicion').classList.add('d-none');
}

function eliminarProducto(id) {
  const actualizados = obtenerProductos().filter(p => p.id !== id);
  guardarProductos(actualizados);
  renderizarTablaAdmin(document.getElementById('filtro-admin').value);
  mostrarAlerta('alerta-general', 'Producto eliminado del menú.', 'warning');
}

function renderizarFacturasAdmin() {
  const tbody = document.querySelector('#tabla-facturas-admin tbody');
  if (!tbody) return;

  const facturas = obtenerFacturas();
  tbody.innerHTML = '';

  if (facturas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary py-3">Aún no se han generado facturas.</td></tr>';
    return;
  }

  facturas.forEach(fac => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="fw-semibold">${fac.folio}</td>
      <td>${fac.cliente}</td>
      <td>${fac.fecha}</td>
      <td class="fw-bold text-success">$${Number(fac.total).toFixed(2)}</td>
      <td>
        <button type="button" class="btn btn-outline-danger btn-sm btn-borrar-factura" data-folio="${fac.folio}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.btn-borrar-factura').forEach(btn => {
    btn.addEventListener('click', () => {
      const folio = btn.getAttribute('data-folio');
      const restantes = obtenerFacturas().filter(f => f.folio !== folio);
      guardarFacturas(restantes);
      renderizarFacturasAdmin();
      mostrarAlerta('alerta-general', `Factura ${folio} eliminada del historial.`, 'info');
    });
  });
}

function inicializarModuloAdmin() {
  document.getElementById('modulo-admin').classList.remove('d-none');
  renderizarTablaAdmin();
  renderizarFacturasAdmin();

  const filtroInput = document.getElementById('filtro-admin');
  if (filtroInput) {
    filtroInput.addEventListener('input', (e) => {
      renderizarTablaAdmin(e.target.value);
    });
  }

  const btnCancelar = document.getElementById('btn-cancelar-edicion');
  if (btnCancelar) {
    btnCancelar.addEventListener('click', limpiarFormularioProducto);
  }

  const formProducto = document.getElementById('form-producto');
  if (formProducto) {
    formProducto.addEventListener('submit', (e) => {
      e.preventDefault();

      const id = document.getElementById('producto-id').value;
      const nombre = document.getElementById('producto-nombre').value.trim();
      const categoria = document.getElementById('producto-categoria').value;
      const precio = parseFloat(document.getElementById('producto-precio').value);
      const stock = parseInt(document.getElementById('producto-stock').value, 10);

      if (!nombre || !categoria || isNaN(precio) || precio <= 0 || isNaN(stock) || stock < 0) {
        mostrarAlerta('alerta-general', 'Verifica todos los campos del producto antes de guardar.', 'danger');
        return;
      }

      const productos = obtenerProductos();

      if (id) {
        const index = productos.findIndex(p => p.id === Number(id));
        if (index !== -1) {
          productos[index] = { id: Number(id), nombre, categoria, precio, stock };
        }
        mostrarAlerta('alerta-general', 'Producto actualizado correctamente.', 'success');
      } else {
        const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1;
        productos.push({ id: nuevoId, nombre, categoria, precio, stock });
        mostrarAlerta('alerta-general', 'Nueva bebida registrada en el menú.', 'success');
      }

      guardarProductos(productos);
      limpiarFormularioProducto();
      renderizarTablaAdmin(filtroInput.value);
    });
  }
}

function renderizarMenuCliente() {
  const tbody = document.querySelector('#tabla-menu-cliente tbody');
  if (!tbody) return;

  const productos = obtenerProductos();
  tbody.innerHTML = '';

  productos.forEach(prod => {
    const sinStock = prod.stock <= 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="fw-semibold">${prod.nombre}</td>
      <td><span class="badge text-bg-light border">${prod.categoria}</span></td>
      <td>$${Number(prod.precio).toFixed(2)}</td>
      <td>${sinStock ? '<span class="badge text-bg-danger">Agotado</span>' : prod.stock + ' disp.'}</td>
      <td class="text-end">
        <button type="button" class="btn btn-primary btn-sm btn-agregar-carrito" data-id="${prod.id}" ${sinStock ? 'disabled' : ''}>
          Agregar
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.btn-agregar-carrito').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-id'));
      agregarAlCarrito(id);
    });
  });
}

function agregarAlCarrito(id) {
  const producto = obtenerProductos().find(p => p.id === id);
  if (!producto || producto.stock <= 0) return;

  const enCarrito = carrito.find(item => item.id === id);
  if (enCarrito) {
    if (enCarrito.cantidad >= producto.stock) {
      mostrarAlerta('alerta-general', `No hay más existencias disponibles de ${producto.nombre}.`, 'warning');
      return;
    }
    enCarrito.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }

  ocultarAlerta('alerta-general');
  renderizarCarrito();
}

function quitarDelCarrito(id) {
  carrito = carrito.filter(item => item.id !== id);
  renderizarCarrito();
}

function renderizarCarrito() {
  const contenedor = document.getElementById('lista-carrito');
  if (!contenedor) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p class="text-secondary small mb-0">Tu orden está vacía. Agrega bebidas del menú.</p>';
    document.getElementById('carrito-subtotal').textContent = '$0.00';
    document.getElementById('carrito-iva').textContent = '$0.00';
    document.getElementById('carrito-total').textContent = '$0.00';
    return;
  }

  let subtotal = 0;
  contenedor.innerHTML = '<ul class="list-group list-group-flush small"></ul>';
  const ul = contenedor.querySelector('ul');

  carrito.forEach(item => {
    const importe = item.precio * item.cantidad;
    subtotal += importe;

    const li = document.createElement('li');
    li.className = 'list-group-item px-0 d-flex justify-content-between align-items-center';
    li.innerHTML = `
      <div>
        <strong>${item.nombre}</strong>
        <span class="text-secondary"> x${item.cantidad}</span>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span>$${importe.toFixed(2)}</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 btn-quitar-item" data-id="${item.id}">&times;</button>
      </div>
    `;
    ul.appendChild(li);
  });

  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  document.getElementById('carrito-subtotal').textContent = '$' + subtotal.toFixed(2);
  document.getElementById('carrito-iva').textContent = '$' + iva.toFixed(2);
  document.getElementById('carrito-total').textContent = '$' + total.toFixed(2);

  document.querySelectorAll('.btn-quitar-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-id'));
      quitarDelCarrito(id);
    });
  });
}

function generarFactura(sesion) {
  if (carrito.length === 0) {
    mostrarAlerta('alerta-general', 'Agrega al menos una bebida antes de generar tu factura.', 'warning');
    return;
  }

  const productos = obtenerProductos();
  let subtotal = 0;

  carrito.forEach(item => {
    subtotal += item.precio * item.cantidad;
    const prod = productos.find(p => p.id === item.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.cantidad);
    }
  });

  guardarProductos(productos);

  const iva = subtotal * 0.16;
  const total = subtotal + iva;
  const folio = 'FAC-' + Date.now().toString().slice(-6);
  const fecha = new Date().toLocaleString('es-MX');

  const nuevaFactura = {
    folio,
    cliente: sesion.nombre,
    fecha,
    items: [...carrito],
    subtotal,
    iva,
    total
  };

  const facturas = obtenerFacturas();
  facturas.unshift(nuevaFactura);
  guardarFacturas(facturas);

  mostrarComprobanteFactura(nuevaFactura);
  carrito = [];
  renderizarCarrito();
  renderizarMenuCliente();
  mostrarAlerta('alerta-general', `Factura ${folio} generada con éxito.`, 'success');
}

function mostrarComprobanteFactura(factura) {
  const card = document.getElementById('comprobante-factura');
  card.classList.remove('d-none');

  document.getElementById('factura-folio').textContent = `Folio: ${factura.folio}`;
  document.getElementById('factura-meta').textContent = `Cliente: ${factura.cliente} | Fecha: ${factura.fecha}`;

  const lista = document.getElementById('factura-items');
  lista.innerHTML = '';
  factura.items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-group-item px-0 d-flex justify-content-between';
    li.innerHTML = `<span>${item.cantidad}x ${item.nombre}</span><span>$${(item.precio * item.cantidad).toFixed(2)}</span>`;
    lista.appendChild(li);
  });

  document.getElementById('factura-subtotal').textContent = '$' + factura.subtotal.toFixed(2);
  document.getElementById('factura-iva').textContent = '$' + factura.iva.toFixed(2);
  document.getElementById('factura-total').textContent = '$' + factura.total.toFixed(2);
}

function inicializarModuloCliente(sesion) {
  document.getElementById('modulo-cliente').classList.remove('d-none');
  renderizarMenuCliente();
  renderizarCarrito();

  document.getElementById('btn-generar-factura').addEventListener('click', () => {
    generarFactura(sesion);
  });

  document.getElementById('btn-limpiar-carrito').addEventListener('click', () => {
    carrito = [];
    renderizarCarrito();
  });

  document.getElementById('btn-imprimir-factura').addEventListener('click', () => {
    window.print();
  });
}

function inicializarDashboard() {
  const sesion = validarAccesoPanel();
  if (!sesion) return;

  const infoSesion = document.getElementById('sesion-info');
  if (infoSesion) {
    infoSesion.textContent = `Hola, ${sesion.nombre}`;
  }

  const btnLogout = document.getElementById('btn-cerrar-sesion');
  if (btnLogout) {
    btnLogout.addEventListener('click', cerrarSesion);
  }

  if (sesion.rol === 'admin') {
    inicializarModuloAdmin();
  } else {
    inicializarModuloCliente(sesion);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarDatosBase();

  if (document.getElementById('modulo-admin') || document.getElementById('modulo-cliente')) {
    inicializarDashboard();
  } else {
    inicializarInicio();
  }
});