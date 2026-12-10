// EDITAR ACÁ: plantel y resultados. El resto de la página se arma solo.
const MIEMBROS = 16;

// foto: ruta en img/ (o null = silueta de camiseta). Para sumar un jugador, agregar una línea.
const PLANTEL = [
  { nombre: "Julián", puesto: "Delantero", dorsal: 9, foto: "img/julian.jpg" },
  { nombre: "Barre", puesto: "Defensa", foto: "img/barre.jpg" },
  { nombre: "Nico Pérez", puesto: "Defensa", foto: "img/nico-perez.jpg" },
  { nombre: "Enzo", puesto: "Defensa central", foto: "img/enzo.jpg" },
  { nombre: "Gastón", puesto: "Arquero", foto: null },
];

// Para sumar un resultado: una línea nueva con rival y goles. Resumen y chips se calculan solos.
const PARTIDOS = [
  { rival: "Falta Envido", nosotros: 3, rivalGoles: 19 },
  { rival: "Joel", nosotros: 20, rivalGoles: 0 },
  { rival: "Nottingham", nosotros: 9, rivalGoles: 0 },
];
