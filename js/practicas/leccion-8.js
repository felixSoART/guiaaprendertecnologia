/* ==========================================================================
   LECCIÓN 8 «Seguridad» — práctica «¿De fiar o engaño?»
   Seis casos. En cada uno se ve un mensaje dibujado y se decide si es de fiar
   o si es un engaño. Usa lo común: TF.crearTest y TF.practicaTerminada.
   Todo es inventado: no hay marcas, ni números de teléfono, ni enlaces de verdad
   (los enlaces dibujados acaban en «.test», que no lleva a ninguna página).
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l8-test');
  if (!TF || !zona) return;

  // Dibujos del redondel que dice de dónde viene cada mensaje (genéricos, sin logotipos).
  function svg(trazos) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + trazos + '</svg>';
  }
  var DIBUJOS = {
    desconocido: '?',
    internet: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5.5 5-5.5 13 0 18M12 3c5.5 5 5.5 13 0 18"/>'),
    ajustes: svg('<circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
    correo: svg('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>')
  };

  function seguro(texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // El mensaje dibujado: arriba, quién lo manda; debajo, lo que dice.
  //   dibujo: lo que va en el redondel (una letra o un SVG)
  //   antes + nombre: «Mensaje de» + «Lucía, tu amiga» (el nombre sale en negrita)
  //   texto: lo que dice · enlace: el enlace dibujado del final (opcional)
  function mensaje(m) {
    return '<div class="l8-mensaje">' +
      '<p class="l8-mensaje__de">' +
        '<span class="l8-mensaje__icono" aria-hidden="true">' + m.dibujo + '</span>' +
        '<span class="l8-mensaje__quien">' + seguro(m.antes) + ' <strong>' + seguro(m.nombre) + '</strong></span>' +
      '</p>' +
      '<p class="l8-mensaje__texto">' + seguro(m.texto) +
        (m.enlace ? ' <span class="l8-enlace">' + seguro(m.enlace) + '</span>' : '') +
      '</p>' +
    '</div>';
  }

  // Los dibujos de las dos respuestas. Con su palabra al lado: no dependen del color.
  var ICONO_FIAR = '<svg class="l8-opcion-icono" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<path d="M24 4l16 5.5v12.5c0 10.5-7 18-16 22-9-4-16-11.5-16-22V9.5z" fill="#1F7A45"/>' +
    '<path d="M16 23.5l6 6L33 17.5" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICONO_ENGANO = '<svg class="l8-opcion-icono" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<path d="M24 6L44.5 41.5h-41z" fill="#FFB703" stroke="#1B2340" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M24 19.5v10.5" fill="none" stroke="#1B2340" stroke-width="4.6" stroke-linecap="round"/>' +
    '<circle cx="24" cy="35.5" r="2.7" fill="#1B2340"/></svg>';

  // Las dos respuestas, siempre en el mismo orden y en el mismo sitio.
  // «pista» es lo que se dice si se toca la que no es.
  function opciones(esEngano, pista) {
    return [
      { texto: 'Es de fiar', icono: ICONO_FIAR, correcta: !esEngano, pista: pista },
      { texto: 'Es un engaño', icono: ICONO_ENGANO, correcta: esEngano, pista: pista }
    ];
  }

  var NO_CONOCES = { dibujo: DIBUJOS.desconocido, antes: 'Mensaje de', nombre: 'un número que no conoces' };

  // Los seis casos. El orden está pensado para que no haya un patrón fácil de adivinar.
  var PREGUNTAS = [
    {
      pregunta: '¿Este mensaje es de fiar?',
      dibujo: mensaje({
        dibujo: NO_CONOCES.dibujo, antes: NO_CONOCES.antes, nombre: NO_CONOCES.nombre,
        texto: 'Su paquete está retenido. Pague 1,99 € aquí:', enlace: 'pago-paquete77.test'
      }),
      opciones: opciones(true, 'Fíjate en dos cosas: te pide dinero y trae un enlace raro.'),
      explicacion: 'Es un engaño: pide dinero y trae un enlace raro.'
    },
    {
      pregunta: '¿Este mensaje es de fiar?',
      dibujo: mensaje({
        dibujo: 'L', antes: 'Mensaje de', nombre: 'Lucía, tu amiga',
        texto: 'Llego a las 6. ¿Hace falta pan?'
      }),
      opciones: opciones(false, 'Mira quién escribe. ¿Te pide dinero o te mete prisa?'),
      explicacion: 'Es de fiar: a Lucía la conoces y no te pide nada raro.'
    },
    {
      pregunta: '¿Este anuncio es de fiar?',
      dibujo: mensaje({
        dibujo: DIBUJOS.internet, antes: 'Anuncio en', nombre: 'una página de internet',
        texto: '¡ENHORABUENA! Has ganado un móvil.', enlace: 'Toca aquí YA'
      }),
      opciones: opciones(true, '¿Has jugado a algo para ganar un premio? Fíjate también en la prisa.'),
      explicacion: 'Es un engaño: un premio que no esperabas y mucha prisa.'
    },
    {
      pregunta: '¿Este mensaje es de fiar?',
      dibujo: mensaje({
        dibujo: NO_CONOCES.dibujo, antes: NO_CONOCES.antes, nombre: NO_CONOCES.nombre,
        texto: 'Hola, soy yo. Se me ha roto el móvil y este es mi número nuevo. ¿Me mandas dinero hoy?'
      }),
      opciones: opciones(true, 'No dice quién es. Y te pide dinero para hoy.'),
      explicacion: 'Es un engaño: no dice quién es, pide dinero y mete prisa.'
    },
    {
      pregunta: '¿Este aviso es de fiar?',
      dibujo: mensaje({
        dibujo: DIBUJOS.ajustes, antes: 'Aviso de tu tablet, dentro de', nombre: 'Ajustes',
        texto: 'Hay una actualización para tu tablet.'
      }),
      opciones: opciones(false, 'Mira dónde sale: dentro de Ajustes. Y no pide dinero ni datos.'),
      explicacion: 'Es de fiar: sale dentro de Ajustes, en tu propia tablet. Es una mejora que la protege.'
    },
    {
      pregunta: '¿Este correo es de fiar?',
      dibujo: mensaje({
        dibujo: DIBUJOS.correo, antes: 'Correo que dice ser de', nombre: 'tu banco',
        texto: 'Su cuenta será bloqueada hoy. Escriba su contraseña aquí:', enlace: 'banco-seguro-clientes.test'
      }),
      opciones: opciones(true, 'Te pide la contraseña. ¿Un banco de verdad hace eso?'),
      explicacion: 'Es un engaño: un banco de verdad nunca pide la contraseña por correo.'
    }
  ];

  var test = TF.crearTest(zona, {
    preguntas: PREGUNTAS,
    alTerminar: function () {
      TF.practicaTerminada(8, { alRepetir: function () { test.reiniciar(); } });
    }
  });
})();
