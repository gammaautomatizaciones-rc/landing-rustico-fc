// EDITAR ACÁ: plantel y resultados. El resto de la página se arma solo.
// Los slugs deben coincidir con la lista SLUGS de api/worker.js (los perfiles tienen comentarios).
const API_URL = "https://rustico-fc-api.gammasg.workers.dev";

// foto: ruta en img/ (o null = silueta de camiseta). Para sumar un jugador, agregar una línea.
const PLANTEL = [
  { slug: "julian", nombre: "Julián", puesto: "Defensa", dorsal: 4, foto: "img/julian.jpg" },
  { slug: "barre", nombre: "Barre", puesto: "Defensa", foto: "img/barre.jpg" },
  { slug: "nico-perez", nombre: "Nico Pérez", puesto: "Defensa", foto: "img/nico-perez.jpg" },
  { slug: "enzo", nombre: "Enzo", puesto: "Defensa central", foto: null },
  { slug: "gaston", nombre: "Gastón", puesto: "Arquero", foto: null },
  { slug: "elias", nombre: "Elías", puesto: "Delantero", foto: null },
  { slug: "mini", nombre: "Mini", puesto: "Delantero", foto: null },
  { slug: "leandro-loto", nombre: "Leandro Loto", puesto: "Arquero / Defensa", foto: null },
  { slug: "facundo", nombre: "Facundo", puesto: "Suplente", foto: null },
  { slug: "fran", nombre: "Fran", puesto: "Arquero / Defensa", foto: null },
  { slug: "nacho", nombre: "Nacho", puesto: "Defensa", pos2: "Delantero", foto: null },
  { slug: "javier-alderete", nombre: "Javier Alderete", puesto: "Suplente", foto: null },
  { slug: "lucas-montoya", nombre: "Lucas Montoya", puesto: "Delantero", foto: "img/montoya.jpg" },
  { slug: "matias-leiva", nombre: "Matías Leiva", puesto: "Defensa", foto: null },
  { slug: "nahuel", nombre: "Nahuel", puesto: "A definir", foto: "img/nahuel.jpg" },
  { slug: "nelson-rodriguez", nombre: "Nelson Rodríguez", puesto: "Suplente", foto: null },
  { slug: "onetech", nombre: "Carmona", puesto: "Suplente", foto: null },
];

// Para sumar un resultado: una línea nueva con rival y goles. Resumen y chips se calculan solos.
const PARTIDOS = [
  { rival: "Falta Envido", nosotros: 3, rivalGoles: 19 },
  { rival: "Joel", nosotros: 20, rivalGoles: 0 },
  { rival: "Nottingham", nosotros: 9, rivalGoles: 0 },
];
