/* ==========================================================================
   LECCIÓN 5 «El teclado» — práctica «Escribe con el teclado»
   Un teclado simulado dentro de la maqueta .tablet. Cada tecla es un <button>
   y escribe en una caja de texto que tampoco es un <input> (así no se abre el
   teclado de verdad del aparato encima del nuestro).
   - Ventana de 600 px o más: teclado completo.
   - Ventana más estrecha: solo las teclas de la práctica (las demás llevan la
     clase .l5-tecla--extra y el CSS las esconde).
   También se puede escribir con el teclado de un ordenador.
   Usa lo común: TF.crearMisiones, TF.anunciar y TF.practicaTerminada.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l5-zona');
  var tablet = document.getElementById('l5-tablet');
  var contenido = document.getElementById('l5-contenido');
  var caja = document.getElementById('l5-caja');
  var cajaTexto = document.getElementById('l5-texto');
  var cursor = document.getElementById('l5-cursor');
  var ayuda = document.getElementById('l5-ayuda');
  var rotulo = document.getElementById('l5-escondido');
  var teclado = document.getElementById('l5-teclado');
  if (!TF || !zona || !tablet || !contenido || !caja || !cajaTexto || !cursor || !ayuda || !teclado) return;

  var MAXIMO = 12;                 // letras que caben en la caja
  var MARGEN_DOBLE_TOQUE = 800;    // tras un acierto, repetir la misma tecla no cuenta
  var MARGEN_MAYUSCULAS = 500;     // un doble toque en Mayúsculas no la apaga

  // Las misiones. Las palabras usan pocas letras distintas (s, o, l, a, n):
  // son las únicas que salen en el teclado reducido de las pantallas estrechas.
  var MISIONES = [
    { id: 'sacar', texto: 'Haz que salga el teclado',
      pista: 'Toca la caja blanca de arriba. Dentro pone «Escribe aquí».',
      hecho: '¡Muy bien! Ha salido el teclado.' },
    { id: 'sol', palabra: 'sol', texto: 'Escribe la palabra «sol»',
      pista: 'Toca la «s», luego la «o» y luego la «l».',
      hecho: '¡Muy bien! Has escrito «sol».' },
    { id: 'borrar', texto: 'Borra la palabra entera',
      pista: 'Es la flecha con una equis. Tócala hasta vaciar la caja.',
      hecho: '¡Todo borrado!' },
    { id: 'ana', palabra: 'Ana', texto: 'Escribe «Ana», con mayúscula',
      pista: 'Toca la flecha hacia arriba. Luego, la «a», la «n» y la «a».',
      hecho: '¡Muy bien! Has escrito «Ana».' }
  ];
  var REDUCIDAS = 'solan';

  // Las cuatro filas. Cada letra lleva al lado el signo que sale con «?123».
  var FILAS = [
    [['q', '1'], ['w', '2'], ['e', '3'], ['r', '4'], ['t', '5'], ['y', '6'], ['u', '7'], ['i', '8'], ['o', '9'], ['p', '0']],
    [['a', '@'], ['s', '#'], ['d', '€'], ['f', '%'], ['g', '&'], ['h', '-'], ['j', '+'], ['k', '('], ['l', ')'], ['ñ', '/']],
    ['mayus', ['z', '¿'], ['x', '?'], ['c', '¡'], ['v', '!'], ['b', ':'], ['n', ';'], ['m', '"'], 'borrar'],
    ['capa', [',', ','], 'espacio', ['.', '.'], 'intro']
  ];
  var DIBUJOS = {
    mayus: '<path d="M12 4 4.5 12H9v7h6v-7h4.5z"/>',
    borrar: '<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="m11.5 9.5 5 5m0-5-5 5"/>',
    intro: '<path d="M19 6v6a2 2 0 0 1-2 2H6"/><path d="m10 10-4 4 4 4"/>'
  };
  var NOMBRES = { mayus: 'Mayúsculas', borrar: 'Borrar', espacio: 'Espacio', intro: 'Intro' };

  var valor = '';                  // lo escrito en la caja
  var visible = false;             // ¿ha salido el teclado?
  var mayus = false;               // ¿está puesta la tecla Mayúsculas?
  var signos = false;              // ¿se ven los números y signos en lugar de las letras?
  var momentoMayus = 0;
  var momentoAcierto = 0;
  var teclaAcierto = null;
  var repaso = null;               // temporizador (ver «fallo»)
  var hayCasi = false;             // hay a la vista un «Casi» de los de esta práctica
  var toqueDentro = false;         // el último toque o clic fue dentro de la maqueta
  var teclasLetra = [];
  var teclaMayus, teclaBorrar, teclaCapa;


  /* EL TECLADO: se crea aquí, tecla a tecla ------------------------------- */

  function dibujo(nombre) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + DIBUJOS[nombre] + '</svg>';
  }

  function crearTecla(dato) {
    var boton;
    if (typeof dato !== 'string') {                      // tecla que escribe
      boton = TF.el('button', { type: 'button', class: 'l5-tecla', 'data-tecla': 'letra', 'data-letra': dato[0] },
        [TF.el('span', { class: 'l5-tecla__letra', texto: dato[0] })]);
      boton.l5Letra = dato[0];
      boton.l5Signo = dato[1];
      if (REDUCIDAS.indexOf(dato[0]) === -1) boton.classList.add('l5-tecla--extra');
      teclasLetra.push(boton);
      return boton;
    }
    if (dato === 'espacio') {
      return TF.el('button', { type: 'button', class: 'l5-tecla l5-tecla--espacio', 'data-tecla': 'espacio', 'aria-label': 'Espacio' },
        [TF.el('span', { class: 'l5-tecla__rotulo', 'aria-hidden': 'true', texto: 'espacio' })]);
    }
    if (dato === 'capa') {
      teclaCapa = TF.el('button', { type: 'button', class: 'l5-tecla l5-tecla--ancha l5-tecla--funcion l5-tecla--extra', 'data-tecla': 'capa', 'aria-label': 'Números y signos' },
        [TF.el('span', { class: 'l5-tecla__rotulo', 'aria-hidden': 'true', texto: '?123' })]);
      return teclaCapa;
    }
    boton = TF.el('button', {
      type: 'button',
      class: 'l5-tecla l5-tecla--ancha l5-tecla--funcion l5-tecla--' + dato + (dato === 'intro' ? ' l5-tecla--extra' : ''),
      'data-tecla': dato,
      'aria-label': NOMBRES[dato],
      html: dibujo(dato)
    });
    if (dato === 'mayus') { boton.setAttribute('aria-pressed', 'false'); teclaMayus = boton; }
    if (dato === 'borrar') teclaBorrar = boton;
    return boton;
  }

  FILAS.forEach(function (fila, i) {
    if (i > 0) teclado.appendChild(TF.el('span', { class: 'l5-salto', 'aria-hidden': 'true' }));
    fila.forEach(function (dato) { teclado.appendChild(crearTecla(dato)); });
  });


  /* PINTAR ---------------------------------------------------------------- */

  function letraDe(boton) {
    if (signos) return boton.l5Signo;
    return mayus ? boton.l5Letra.toUpperCase() : boton.l5Letra;
  }

  function pintarTeclas() {
    for (var i = 0; i < teclasLetra.length; i++) teclasLetra[i].firstChild.textContent = letraDe(teclasLetra[i]);
    teclaMayus.setAttribute('aria-pressed', mayus ? 'true' : 'false');
    teclaMayus.disabled = signos;
    teclaCapa.firstChild.textContent = signos ? 'ABC' : '?123';
    teclaCapa.setAttribute('aria-label', signos ? 'Letras' : 'Números y signos');
  }

  function pintarCaja() {
    cajaTexto.textContent = valor;
    ayuda.hidden = valor !== '';
    cursor.hidden = !visible;
    caja.setAttribute('aria-label', 'Caja de texto. ' + (valor === '' ? 'Está vacía.' : 'Pone: ' + valor));
  }

  function ponerTeclado(si) {
    visible = si;
    teclado.hidden = !si;
    if (rotulo) rotulo.hidden = si;
    contenido.classList.toggle('l5-activa', si);
    pintarCaja();
  }

  function sugerirBorrar(si) { teclaBorrar.classList.toggle('l5-tecla--sugerida', !!si); }


  /* MISIONES -------------------------------------------------------------- */

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alTerminar: function () { TF.practicaTerminada(5, { alRepetir: reiniciar }); }
  });

  // «Casi. Prueba otra vez.» con un texto propio.
  // Devuelve false si no ha contado (doble toque, o ya no quedan misiones).
  function casi(texto) {
    if (!misiones.actual()) return false;
    var contado = misiones.casi(texto);
    if (contado) hayCasi = true;
    return contado;
  }

  function acierto(tecla) {
    window.clearTimeout(repaso);
    sugerirBorrar(false);
    hayCasi = false;
    momentoAcierto = Date.now();
    teclaAcierto = tecla || null;
    misiones.completar();
  }

  // Fallo amable. Si no ha contado (justo después de un acierto), se repasa un poco más tarde.
  function fallo(texto) {
    window.clearTimeout(repaso);
    if (casi(texto)) sugerirBorrar(true);
    else repaso = window.setTimeout(comprobar, MARGEN_DOBLE_TOQUE + 60);
  }

  // Cuando lo escrito vuelve a ir bien, el «Casi» ya no vale: en su lugar sale la pista de la misión.
  function quitarCasi() {
    sugerirBorrar(false);
    if (hayCasi) { hayCasi = false; misiones.pista(); }
  }

  function textoDeAyuda(meta) {
    var comunes = 0;
    while (comunes < valor.length && comunes < meta.length && valor.charAt(comunes) === meta.charAt(comunes)) comunes++;
    var sobran = valor.length - comunes;
    var mala = valor.charAt(comunes);
    var buena = meta.charAt(comunes);
    if (sobran === 1 && buena && mala.toLowerCase() === buena.toLowerCase()) {
      return buena === buena.toLowerCase()
        ? 'Esa letra va en minúscula. Bórrala y escríbela otra vez.'
        : 'La «' + buena + '» va en mayúscula. Bórrala y toca la flecha hacia arriba.';
    }
    if (sobran > 1) return 'Sobran letras. Bórralas con la flecha de la equis.';
    return /[a-zñ]/i.test(mala)
      ? 'Esa letra no va ahí. Bórrala con la flecha de la equis.'
      : 'Eso no va ahí. Bórralo con la flecha de la equis.';
  }

  // Mira lo escrito y decide: misión hecha, va bien o hay que borrar algo.
  function comprobar(tecla) {
    window.clearTimeout(repaso);
    var actual = misiones.actual();
    if (!actual) { sugerirBorrar(false); return; }
    var mision = actual.mision;
    if (mision.id === 'borrar') {
      if (valor === '') acierto(tecla);
      else if (tecla !== 'borrar') fallo('Esa tecla escribe. Para borrar, toca la flecha de la equis.');
      else quitarCasi();                                 // ya está borrando: el «Casi» de antes sobra
      return;
    }
    if (!mision.palabra) return;
    if (valor === mision.palabra) acierto(tecla);
    else if (mision.palabra.indexOf(valor) === 0) quitarCasi();
    else fallo(textoDeAyuda(mision.palabra));
  }


  /* LO QUE HACE CADA TECLA ------------------------------------------------- */

  function anunciar() { TF.anunciar(valor === '' ? 'La caja está vacía.' : 'Escrito: ' + valor); }

  function escribir(letra, tecla) {
    if (valor.length >= MAXIMO) { comprobar(tecla); return; }
    valor += letra;
    if (mayus) { mayus = false; pintarTeclas(); }       // Mayúsculas se quita sola tras una letra
    pintarCaja();
    anunciar();
    comprobar(tecla);
  }

  // «tecla» dice qué se ha pulsado: 'mayus', 'borrar', 'capa', 'intro' o el signo que se escribe.
  function pulsar(tecla) {
    if (!visible) return;
    // Doble toque: repetir enseguida la tecla que acaba de completar una misión no cuenta.
    if (tecla === teclaAcierto && Date.now() - momentoAcierto < MARGEN_DOBLE_TOQUE) return;

    if (tecla === 'mayus') {
      if (signos) return;
      if (mayus && Date.now() - momentoMayus < MARGEN_MAYUSCULAS) return;   // doble toque: sigue puesta
      mayus = !mayus;
      momentoMayus = Date.now();
      pintarTeclas();
      TF.anunciar(mayus ? 'Mayúsculas puesta.' : 'Mayúsculas quitada.');
    } else if (tecla === 'capa') {
      signos = !signos;
      mayus = false;
      pintarTeclas();
    } else if (tecla === 'borrar') {
      if (valor === '') return;
      valor = valor.slice(0, -1);
      pintarCaja();
      anunciar();
      comprobar('borrar');
    } else if (tecla === 'intro') {
      casi('Esa es la tecla Intro. Ahora no hace falta.');
    } else {
      escribir(tecla, tecla);
    }
  }

  // Toques y clics en las teclas.
  teclado.addEventListener('click', function (ev) {
    var boton = ev.target.closest ? ev.target.closest('.l5-tecla') : null;
    if (!boton || boton.disabled) return;
    var tipo = boton.getAttribute('data-tecla');
    pulsar(tipo === 'letra' ? letraDe(boton) : (tipo === 'espacio' ? ' ' : tipo));
    // Con dedo o ratón, la tecla suelta el foco: así las teclas Intro y Espacio de un teclado
    // de ordenador no vuelven a «pulsarla». (Con el tabulador, ev.detail es 0 y el foco se queda.)
    if (ev.detail > 0 && typeof boton.blur === 'function') boton.blur();
  });

  // La caja de texto y el resto de la pantalla.
  contenido.addEventListener('click', function (ev) {
    if (visible) return;                                 // con el teclado fuera, tocar aquí no hace nada
    if (caja.contains(ev.target)) {
      ponerTeclado(true);
      if (ev.detail > 0) caja.blur();
      if (misiones.es('sacar')) acierto(null);
    } else if (misiones.es('sacar')) {
      misiones.casi();
    }
  });


  /* TECLADO DE ORDENADOR --------------------------------------------------- */

  var VALIDAS = /^[a-zñáéíóúü0-9.,;:¿?¡!@#€%&()\/"+-]$/i;

  function marcarToque(ev) { toqueDentro = tablet.contains(ev.target); }
  document.addEventListener('mousedown', marcarToque);
  document.addEventListener('touchstart', marcarToque, { passive: true });

  function seVeLaTablet() {
    var r = tablet.getBoundingClientRect();
    var alto = window.innerHeight || document.documentElement.clientHeight;
    return r.bottom > 0 && r.top < alto;
  }

  // Enciende un momento la tecla de la pantalla que corresponde a la del ordenador.
  function destello(boton) {
    if (!boton) return;
    boton.classList.add('l5-tecla--pulsada');
    window.setTimeout(function () { boton.classList.remove('l5-tecla--pulsada'); }, 160);
  }

  function teclaDePantalla(letra) {
    var buscada = letra.toLowerCase();
    for (var i = 0; i < teclasLetra.length; i++) {
      if (String(letraDe(teclasLetra[i])).toLowerCase() === buscada) return teclasLetra[i];
    }
    return null;
  }

  document.addEventListener('keydown', function (ev) {
    if (!visible || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing) return;
    var foco = document.activeElement;
    var etiqueta = foco && foco.tagName ? foco.tagName.toLowerCase() : '';
    if (etiqueta === 'input' || etiqueta === 'textarea' || etiqueta === 'select' || (foco && foco.isContentEditable)) return;
    if (!seVeLaTablet()) return;
    var k = ev.key;

    if (k === 'Backspace') {
      ev.preventDefault();
      destello(teclaBorrar);
      pulsar('borrar');
      return;
    }
    if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
      // Espacio e Intro ya hacen otras cosas en la página (pulsar el botón que tiene el foco,
      // bajar la página). Solo escriben si lo último que se tocó fue la maqueta y ningún
      // botón tiene el foco.
      var libre = !foco || foco === document.body || foco === document.documentElement;
      if (!libre || !toqueDentro) return;
      ev.preventDefault();
      if (ev.repeat) return;
      if (k === 'Enter') { destello(teclado.querySelector('.l5-tecla--intro')); pulsar('intro'); }
      else { destello(teclado.querySelector('.l5-tecla--espacio')); pulsar(' '); }
      return;
    }
    if (typeof k === 'string' && k.length === 1 && VALIDAS.test(k)) {
      ev.preventDefault();
      if (ev.repeat) return;                             // dejar la tecla apretada no repite la letra
      destello(teclaDePantalla(k));
      // Una letra del ordenador sale tal cual (con su tecla de mayúsculas, si la lleva).
      // Si está puesta la Mayúsculas de la pantalla, también sale en mayúscula.
      escribir(mayus ? k.toUpperCase() : k, k);
    }
  });


  /* VOLVER A EMPEZAR Y CAMBIOS DE TAMAÑO ----------------------------------- */

  function reiniciar() {
    window.clearTimeout(repaso);
    valor = '';
    mayus = false;
    signos = false;
    momentoAcierto = 0;
    teclaAcierto = null;
    hayCasi = false;
    sugerirBorrar(false);
    pintarTeclas();
    ponerTeclado(false);
    misiones.reiniciar();
  }

  // En el teclado reducido no está la tecla «ABC»: si la ventana se estrecha, vuelven las letras.
  window.addEventListener('resize', function () {
    if (signos && window.matchMedia && window.matchMedia('(max-width: 599px)').matches) {
      signos = false;
      pintarTeclas();
    }
  });

  pintarTeclas();
  ponerTeclado(false);
})();
