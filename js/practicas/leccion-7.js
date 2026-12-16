/* ==========================================================================
   LECCIÓN 7 «Apps importantes» — práctica «¿Qué app necesito?»
   Seis situaciones de la vida diaria. En cada una se elige la app que sirve.
   Usa lo común: TF.crearTest y TF.practicaTerminada.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l7-test');
  if (!TF || !zona) return;

  // El icono de una app: el mismo dibujo del paso 1 (está definido en el HTML, en <symbol>).
  function icono(nombre) {
    var id = '#l7-i-' + nombre;
    return '<svg class="l7-icono" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<use href="' + id + '" xlink:href="' + id + '"/></svg>';
  }

  // Las apps que salen como respuesta: su nombre y su icono (genérico, sin logotipos).
  var APPS = {
    camara: { texto: 'Cámara', icono: icono('camara') },
    fotos: { texto: 'Fotos o Galería', icono: icono('fotos') },
    whatsapp: { texto: 'WhatsApp', icono: icono('mensajes') },
    youtube: { texto: 'YouTube', icono: icono('video') },
    gmail: { texto: 'Gmail', icono: icono('correo') },
    maps: { texto: 'Maps', icono: icono('mapa') },
    tienda: { texto: 'Play Store', icono: icono('tienda') }
  };

  // La respuesta buena y las otras dos. Cada una de las otras lleva su pista:
  // dice para qué sirve de verdad esa app.
  function buena(app) {
    return { texto: APPS[app].texto, icono: APPS[app].icono, correcta: true };
  }
  function otra(app, pista) {
    return { texto: APPS[app].texto, icono: APPS[app].icono, pista: pista };
  }

  var PREGUNTAS = [
    {
      pregunta: 'Quieres hacer una foto a un gato. ¿Qué app abres?',
      opciones: [
        buena('camara'),
        otra('fotos', 'Ahí se ven las fotos ya hechas. Tú quieres hacer una nueva.'),
        otra('youtube', 'YouTube es para ver vídeos. Busca la app que hace fotos.')
      ],
      explicacion: 'La app Cámara hace fotos y vídeos.'
    },
    {
      pregunta: 'Quieres ver las fotos que hiciste ayer. ¿Qué app abres?',
      opciones: [
        buena('fotos'),
        otra('camara', 'La cámara hace fotos nuevas. Las de ayer ya están guardadas.'),
        otra('maps', 'Maps enseña mapas. Busca la app que guarda tus fotos.')
      ],
      explicacion: 'Las fotos que haces se guardan solas en Fotos (o Galería).'
    },
    {
      pregunta: 'Quieres ver a tu familia mientras habláis. ¿Qué app abres?',
      opciones: [
        buena('whatsapp'),
        otra('gmail', 'Gmail es para escribir cartas. Ahí no os veis.'),
        otra('fotos', 'Ahí solo hay fotos guardadas. Busca la app para llamar.')
      ],
      explicacion: 'En WhatsApp puedes hacer una videollamada. Así os veis.'
    },
    {
      pregunta: 'Quieres ver un vídeo de una receta. ¿Qué app abres?',
      opciones: [
        buena('youtube'),
        otra('maps', 'Maps enseña mapas, no vídeos.'),
        otra('gmail', 'Gmail es para el correo. Busca la app de los vídeos.')
      ],
      explicacion: 'En YouTube hay vídeos de casi todo: recetas, música, animales…'
    },
    {
      pregunta: 'Quieres saber cómo llegar a un sitio. ¿Qué app abres?',
      opciones: [
        buena('maps'),
        otra('camara', 'La cámara hace fotos. Busca la app de los mapas.'),
        otra('whatsapp', 'WhatsApp es para hablar con la gente. Busca la app de los mapas.')
      ],
      explicacion: 'Maps te enseña el mapa y el camino para llegar.'
    },
    {
      pregunta: 'Quieres una app nueva. ¿Dónde la buscas?',
      opciones: [
        buena('tienda'),
        otra('youtube', 'En YouTube hay vídeos. Las apps nuevas están en una tienda.'),
        otra('fotos', 'Ahí solo hay fotos. Las apps nuevas están en una tienda.')
      ],
      explicacion: 'Play Store es la tienda de las apps. En iPad se llama App Store.'
    }
  ];

  var test = TF.crearTest(zona, {
    preguntas: PREGUNTAS,
    barajar: true,                       // las respuestas salen cada vez en otro orden
    alTerminar: function () {
      TF.practicaTerminada(7, { alRepetir: function () { test.reiniciar(); } });
    }
  });

  // Dibujos de los pasos (.l7-animado): el aro amarillo parpadea 3 veces cuando el dibujo
  // entra en pantalla y se para. Así nada se mueve sin parar mientras se lee.
  var animados = document.querySelectorAll('.l7-animado');
  var CLASE_EN_MARCHA = 'l7-animado--en-marcha';
  var i;
  if (animados.length && !TF.sinMovimiento()) {
    if ('IntersectionObserver' in window) {
      var ojo = new window.IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { e.target.classList.toggle(CLASE_EN_MARCHA, e.isIntersecting); });
      }, { threshold: 0.6 });
      for (i = 0; i < animados.length; i++) ojo.observe(animados[i]);
    } else {
      for (i = 0; i < animados.length; i++) animados[i].classList.add(CLASE_EN_MARCHA);
    }
  }
})();
