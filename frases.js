// Frases icónicas al estilo Homero, en primera persona. {n} = el apodo. Humor de vestuario, sin vueltas feas.
var Frases = (function () {
  var L = [
    "Me gusta la tele fuerte y la birra fría.",
    "Soy {n}. ¡Mmm… pozo!",
    "¡Dooh! Otra vez me comí todas las empanadas.",
    "Intentar es el primer paso hacia el fracaso.",
    "{n}: si no puedo hacerlo bien, que lo haga otro.",
    "¡Ay, qué rico! Un asado más.",
    "Nunca es tarde para otra cerveza.",
    "Yo no juego mal: la pelota me tiene bronca.",
    "¡Mmm… choripán!",
    "Si algo sale mal, la culpa es del árbitro. Siempre.",
    "No me hables de dieta que estoy masticando.",
    "Para entrar en calor, un fernet. Para entrenar, mañana.",
    "Soy {n} y vine por el tercer tiempo.",
    "¡Gol! Bueno, casi. Bueno, no. Pero qué lindo se vio.",
    "Mi sueño: una pizza del tamaño de la cancha.",
    "Corrí tanto que me quedé sin aire. Fueron tres metros.",
    "El que dijo que el dinero no da la felicidad nunca probó un asado gratis.",
    "¡Qué lindo es no hacer nada y después descansar!",
    "Yo defiendo con el corazón. Las piernas llegan después.",
    "{n} nunca llega tarde: los demás llegan temprano.",
    "Un picadito y a casa. Dijo {n}, tres horas atrás.",
    "Si la pelota no viene, voy yo. Si no voy, que venga.",
    "Prometo bajar la panza después del asado. De mañana.",
    "¡Dooh! Me olvidé los botines. Otra vez.",
    "Los lunes me duele todo. Los martes también. Pero el domingo juego.",
  ];
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function indice(nick) { var g = parseInt(RFC.ls("rfc_frase"), 10); return g >= 0 && g < L.length ? g : hash(nick) % L.length; }
  function de(nick) { return L[indice(nick)].replace(/\{n\}/g, nick); }
  function asignar(nick) { RFC.ls("rfc_frase", String(hash(nick) % L.length)); }
  function otra(nick) { RFC.ls("rfc_frase", String((indice(nick) + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length)); }
  return { de: de, asignar: asignar, otra: otra };
})();