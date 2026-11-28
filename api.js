const URL_API_CAFE = 'https://api.sampleapis.com/coffee/hot';

const BEBIDAS_RESPALDO = [
  {
    title: 'Espresso Doble',
    description: 'Extracción concentrada de café de tueste medio con crema densa y aroma intenso.',
    ingredients: ['Café espresso', 'Agua caliente'],
    image: 'https://placehold.co/600x400/4b3621/ffffff?text=Espresso+Doble'
  },
  {
    title: 'Cappuccino Clásico',
    description: 'Balance de espresso, leche vaporizada y espuma cremosa espolvoreada con cacao.',
    ingredients: ['Espresso', 'Leche vaporizada', 'Espuma de leche'],
    image: 'https://placehold.co/600x400/6f4e37/ffffff?text=Cappuccino'
  },
  {
    title: 'Latte Vainilla',
    description: 'Café suave con leche cremosa y un toque dulce de vainilla natural.',
    ingredients: ['Espresso', 'Leche', 'Jarabe de vainilla'],
    image: 'https://placehold.co/600x400/8b5a2b/ffffff?text=Latte+Vainilla'
  },
  {
    title: 'Mocha Oscuro',
    description: 'Combinación de espresso recién molido y chocolate oscuro de gran cuerpo.',
    ingredients: ['Espresso', 'Chocolate oscuro', 'Leche'],
    image: 'https://placehold.co/600x400/3b2314/ffffff?text=Mocha+Oscuro'
  },
  {
    title: 'Americano León',
    description: 'Espresso diluido en agua caliente para un perfil limpio, aromático y equilibrado.',
    ingredients: ['Espresso', 'Agua filtrada'],
    image: 'https://placehold.co/600x400/5c4033/ffffff?text=Americano'
  },
  {
    title: 'Macchiato Caramelo',
    description: 'Leche texturizada con espresso y un toque de caramelo dorado.',
    ingredients: ['Espresso', 'Leche', 'Caramelo'],
    image: 'https://placehold.co/600x400/7c4d2b/ffffff?text=Macchiato'
  }
];

function pintarTarjetasCafe(bebidas) {
  const contenedor = document.getElementById('contenedor-api-cafe');
  if (!contenedor) return;

  contenedor.innerHTML = '';

  bebidas.forEach(item => {
    const ingredientes = Array.isArray(item.ingredients) && item.ingredients.length > 0
      ? item.ingredients.join(', ')
      : 'Ingredientes tradicionales';

    const imagenSegura = item.image && item.image.startsWith('http')
      ? item.image
      : 'https://placehold.co/600x400/6f4e37/ffffff?text=CafeLeon';

    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4';

    col.innerHTML = `
      <article class="card h-100 shadow-sm border-0">
        <img src="${imagenSegura}" class="card-img-top object-fit-cover" style="height: 200px;" alt="Bebida ${item.title}" onerror="this.onerror=null;this.src='https://placehold.co/600x400/6f4e37/ffffff?text=CafeLeon';">
        <div class="card-body d-flex flex-column">
          <h3 class="h5 fw-bold mb-2">${item.title}</h3>
          <p class="card-text text-secondary small flex-grow-1">${item.description || 'Especialidad artesanal preparada al momento.'}</p>
          <div class="mt-2 pt-2 border-top small">
            <span class="fw-semibold text-dark">Ingredientes:</span>
            <span class="text-muted">${ingredientes}</span>
          </div>
        </div>
      </article>
    `;

    contenedor.appendChild(col);
  });
}

async function cargarCatalogoApi() {
  const contenedor = document.getElementById('contenedor-api-cafe');
  const estado = document.getElementById('api-estado');
  if (!contenedor || !estado) return;

  estado.className = 'alert alert-info';
  estado.textContent = 'Consultando catálogo internacional desde la API JSON...';

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 5000);

  try {
    const respuesta = await fetch(URL_API_CAFE, { signal: controlador.signal });
    clearTimeout(temporizador);

    if (!respuesta.ok) {
      throw new Error('HTTP ' + respuesta.status);
    }

    const data = await respuesta.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Respuesta JSON vacía');
    }

    const seleccion = data.slice(0, 6);
    estado.className = 'alert alert-success';
    estado.textContent = `Conexión exitosa: se cargaron ${seleccion.length} especialidades desde SampleAPIs Coffee.`;
    pintarTarjetasCafe(seleccion);
  } catch (error) {
    clearTimeout(temporizador);
    estado.className = 'alert alert-warning';
    estado.textContent = 'La API externa no respondió a tiempo; se cargó el catálogo JSON local de respaldo.';
    pintarTarjetasCafe(BEBIDAS_RESPALDO);
  }
}