/* ==========================================================================
   LECCIÓN 1 «Conoce tu tablet» — práctica «Toca la parte»
   Se pide una parte cada vez y el usuario la toca en el dibujo.
   Usa lo común: TF.crearMisiones, TF.icono y TF.practicaTerminada.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l1-zona');
  var dibujo = document.getElementById('l1-dibujo');
  if (!TF || !zona || !dibujo) return;

  // Nombre de cada parte y lo que se dice al encontrarla.
  var PARTES = {
    encendido: { nombre: 'Botón de encendido', bien: '¡Muy bien! Ese es el botón de encendido.' },
    camara: { nombre: 'Cámara', bien: '¡Muy bien! Esa es la cámara.' },
    puerto: { nombre: 'Puerto de carga', bien: '¡Muy bien! Ese es el puerto de carga.' },
    volumen: { nombre: 'Botones de volumen', bien: '¡Muy bien! Esos son los botones de volumen.' },
    pantalla: { nombre: 'Pantalla', bien: '¡Muy bien! Esa es la pantalla.' }
  };

  // Las misiones, en orden. «parte» dice qué zona hay que tocar.
  // Las pistas son cortas: en un móvil hay poco sitio.
  var MISIONES = [
    { parte: 'encendido', texto: 'Toca el botón de encendido', pista: 'Está en el borde derecho, arriba. Es el botón que está solo.' },
    { parte: 'camara', texto: 'Toca la cámara', pista: 'Es un puntito redondo. Está arriba, en el centro.' },
    { parte: 'puerto', texto: 'Toca el puerto de carga', pista: 'Está abajo, en el centro. Ahí entra el cable.' },
    { parte: 'volumen', texto: 'Toca los botones de volumen', pista: 'Están en el borde derecho. Son dos botones juntos.' },
    { parte: 'pantalla', texto: 'Toca la pantalla', pista: 'Es la parte más grande. Está en el centro.' }
  ];

  var botones = dibujo.querySelectorAll('.l1-parte');
  var i;
  for (i = 0; i < botones.length; i++) {
    botones[i].setAttribute('data-rotulo', botones[i].getAttribute('aria-label') || '');
  }

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alTerminar: function () {
      TF.practicaTerminada(1, { alRepetir: reiniciar });
    }
  });

  function marcarHecha(boton, parte) {
    boton.classList.remove('l1-parte--casi');
    boton.classList.add('l1-parte--hecha');
    boton.setAttribute('aria-label', PARTES[parte].nombre + ' (encontrado)');
    if (!boton.querySelector('.l1-parte__check')) {
      boton.appendChild(TF.el('span', { class: 'l1-parte__check', 'aria-hidden': 'true', html: TF.icono('check') }));
    }
  }

  function quitarCasi() {
    for (var k = 0; k < botones.length; k++) botones[k].classList.remove('l1-parte--casi');
  }

  function alTocar(boton) {
    var actual = misiones.actual();
    if (!actual) return;                               // ya están todas hechas
    var parte = boton.getAttribute('data-parte');
    quitarCasi();
    if (parte === actual.mision.parte) {
      marcarHecha(boton, parte);
      misiones.completar(PARTES[parte].bien);
    } else if (boton.classList.contains('l1-parte--hecha')) {
      misiones.casi('Esa parte ya la has encontrado. Busca otra.');
    } else if (misiones.casi()) {                      // «Casi. Prueba otra vez.» + la pista
      boton.classList.add('l1-parte--casi');           // (casi() da false justo tras un acierto: doble toque)
    }
  }

  for (i = 0; i < botones.length; i++) {
    (function (boton) {
      boton.addEventListener('click', function (ev) {
        ev.stopPropagation();
        alTocar(boton);
      });
    })(botones[i]);
  }

  // Un toque en el dibujo, pero fuera de las partes: también se responde con calma.
  dibujo.addEventListener('click', function () {
    if (!misiones.actual()) return;
    quitarCasi();
    misiones.casi();
  });

  function reiniciar() {
    for (var k = 0; k < botones.length; k++) {
      var b = botones[k];
      b.classList.remove('l1-parte--hecha', 'l1-parte--casi');
      b.setAttribute('aria-label', b.getAttribute('data-rotulo'));
      var marca = b.querySelector('.l1-parte__check');
      if (marca) b.removeChild(marca);
    }
    misiones.reiniciar();
  }

  // Dibujos animados de los pasos (.l1-animado): se mueven 3 veces cuando entran en
  // pantalla y se paran. Así nada se mueve sin parar mientras se lee.
  var animados = document.querySelectorAll('.l1-animado');
  var CLASE_EN_MARCHA = 'l1-animado--en-marcha';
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
