const CLAVE_USUARIOS = 'cafeleon_usuarios';
const CLAVE_PRODUCTOS = 'cafeleon_productos';
const CLAVE_FACTURAS = 'cafeleon_facturas';
const CLAVE_SESION = 'cafeleon_sesion';

function inicializarDatosBase() {
  if (!localStorage.getItem(CLAVE_USUARIOS)) {
    const usuariosIniciales = [
      { usuario: 'admin', password: '1234', nombre: 'Administrador General', rol: 'admin' },
      { usuario: 'cliente', password: '1234', nombre: 'Cliente Frecuente', rol: 'cliente' }
    ];
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuariosIniciales));
  }

  if (!localStorage.getItem(CLAVE_PRODUCTOS)) {
    const productosIniciales = [
      { id: 1, nombre: 'Americano de la Casa', categoria: 'Caliente', precio: 38.0, stock: 25 },
      { id: 2, nombre: 'Cappuccino Vainilla', categoria: 'Caliente', precio: 52.0, stock: 18 },
      { id: 3, nombre: 'Cold Brew Naranja', categoria: 'Fría', precio: 58.0, stock: 14 },
      { id: 4, nombre: 'Matcha Latte', categoria: 'Especialidad', precio: 64.0, stock: 12 }
    ];
    localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(productosIniciales));
  }

  if (!localStorage.getItem(CLAVE_FACTURAS)) {
    localStorage.setItem(CLAVE_FACTURAS, JSON.stringify([]));
  }
}

function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) || [];
}

function obtenerProductos() {
  return JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS)) || [];
}

function guardarProductos(lista) {
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(lista));
}

function obtenerFacturas() {
  return JSON.parse(localStorage.getItem(CLAVE_FACTURAS)) || [];
}

function guardarFacturas(lista) {
  localStorage.setItem(CLAVE_FACTURAS, JSON.stringify(lista));
}

function iniciarSesion(usuario, password) {
  const usuarios = obtenerUsuarios();
  const limpio = usuario.trim().toLowerCase();
  const encontrado = usuarios.find(u => u.usuario.toLowerCase() === limpio && u.password === password);

  if (!encontrado) {
    return null;
  }

  const sesion = {
    usuario: encontrado.usuario,
    nombre: encontrado.nombre,
    rol: encontrado.rol
  };

  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  return sesion;
}

function obtenerSesionActiva() {
  const raw = sessionStorage.getItem(CLAVE_SESION);
  return raw ? JSON.parse(raw) : null;
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  window.location.href = 'index.html';
}

function validarAccesoPanel() {
  const sesion = obtenerSesionActiva();
  if (!sesion) {
    window.location.href = 'index.html';
    return null;
  }
  return sesion;
}