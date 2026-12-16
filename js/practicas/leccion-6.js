/* ==========================================================================
   LECCIÓN 6 «Internet con Chrome» — práctica «Busca en internet»
   Un navegador de mentira dentro de la maqueta .tablet: pestañas, flecha atrás,
   barra y página. No hay teclado: al tocar la barra salen búsquedas ya escritas.
   Usa lo común: TF.crearMisiones y TF.practicaTerminada.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l6-zona');
  var tablet = document.getElementById('l6-tablet');
  if (!TF || !zona || !tablet) return;

  var pantalla = tablet.querySelector('.tablet__pantalla');
  var pagina = document.getElementById('l6-pagina');
  var vistas = pagina.querySelectorAll('[data-vista]');
  var barra = document.getElementById('l6-barra');
  var barraTexto = document.getElementById('l6-barra-texto');
  var atras = document.getElementById('l6-atras');
  var pestana1 = document.getElementById('l6-pestana-1');
  var pestana2 = document.getElementById('l6-pestana-2');
  var nombre1 = document.getElementById('l6-nombre-1');

  var BUSQUEDA = 'el tiempo mañana';       // la búsqueda que pide la misión 2
  var BARRA_VACIA = 'Busca en internet';   // lo que pone la barra antes de buscar
  var PAGINA = 'El tiempo en tu ciudad';   // la página que pide la misión 3
  var MARGEN_DOBLE_TOQUE = 700;            // ms: tras un acierto, lo que sale bajo el dedo aún no cuenta

  // Las misiones, en orden. Textos cortos: en un móvil hay poco sitio.
  // La felicitación («hecho») cabe en UNA línea en un móvil (unas 20 letras): con dos,
  // la caja amarilla ya no cabe en su hueco y la tablet no se ve entera debajo.
  var MISIONES = [
    { id: 'barra', texto: 'Toca la barra de arriba', pista: 'Es la casilla larga que tiene una lupa.', hecho: '¡Muy bien!' },
    { id: 'buscar', texto: 'Elige «' + BUSQUEDA + '»', pista: 'Mira las tres búsquedas. Es la del medio.', hecho: '¡Eso es!' },
    { id: 'abrir', texto: 'Abre «' + PAGINA + '»', pista: 'Es la segunda de la lista. No pone «Patrocinado».', hecho: '¡Página abierta!' },
    { id: 'atras', texto: 'Vuelve atrás con la flecha', pista: 'La flecha está arriba a la izquierda, junto a la barra.', hecho: '¡Has vuelto atrás!' },
    { id: 'nueva', texto: 'Abre una pestaña nueva', pista: 'Toca el signo + de arriba, al lado de la pestaña.', hecho: '¡Pestaña nueva!' },
    { id: 'cerrar', texto: 'Cierra esa pestaña', pista: 'Toca la equis (×) de la pestaña que pone «Nueva».', hecho: '¡Pestaña cerrada!' }
  ];

  // Cómo está el navegador. Solo cambia cuando se acierta una misión: así nunca se atasca.
  //   vista: 'inicio' | 'sugerencias' | 'buscando' | 'resultados' | 'web'  (lo que enseña la primera pestaña)
  //   dos:   true si está abierta, y delante, la pestaña nueva
  var estado = { vista: 'inicio', dos: false };
  var escribiendo = null;      // temporizador mientras la búsqueda «se escribe sola»
  var ultimoAcierto = 0;

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alTerminar: function () {
      TF.practicaTerminada(6, { alRepetir: reiniciar });
    }
  });

  function marcarPestana(pestana, delante) {
    pestana.classList.toggle('l6-pestana--activa', delante);
    var nombre = pestana.querySelector('.l6-pestana__nombre');
    if (delante) nombre.setAttribute('aria-current', 'true'); else nombre.removeAttribute('aria-current');
  }

  // Pinta toda la pantalla a partir de «estado».
  function pintar() {
    var vista = estado.dos ? 'inicio' : estado.vista;      // la pestaña nueva enseña la página de inicio
    var i;
    for (i = 0; i < vistas.length; i++) vistas[i].hidden = vistas[i].getAttribute('data-vista') !== vista;

    pestana2.hidden = !estado.dos;
    marcarPestana(pestana1, !estado.dos);
    marcarPestana(pestana2, estado.dos);
    nombre1.textContent = (estado.vista === 'inicio' || estado.vista === 'sugerencias') ? 'Inicio' : 'El tiempo';

    var texto = '';
    if (vista === 'inicio') texto = BARRA_VACIA;
    else if (vista === 'resultados') texto = BUSQUEDA;
    else if (vista === 'web') texto = PAGINA;
    barraTexto.textContent = texto;
    barra.classList.toggle('l6-barra--vacia', vista === 'inicio');
    barra.classList.toggle('l6-barra--activa', vista === 'sugerencias' || vista === 'buscando');
    barra.setAttribute('aria-label', 'Barra para buscar' + (texto && vista !== 'inicio' ? ': ' + texto : ''));

    atras.classList.toggle('l6-atras--apagada', vista !== 'resultados' && vista !== 'web');
  }

  function quitarCasi() {
    var marcados = pantalla.querySelectorAll('.l6-casi');
    for (var i = 0; i < marcados.length; i++) marcados[i].classList.remove('l6-casi');
  }

  // Fallo amable: «Casi. Prueba otra vez.» con la pista (o con un texto propio).
  // misiones.casi() da false justo después de un acierto (doble toque): entonces no se marca nada.
  function casi(boton, texto) {
    if (misiones.casi(texto) && boton) boton.classList.add('l6-casi');
  }

  function acierto() {
    ultimoAcierto = Date.now();
    misiones.completar();
  }

  // Si el botón tocado ha desaparecido, el foco del teclado pasa a la página (no se pierde).
  function cuidarFoco(boton) {
    if (!boton || boton.offsetParent !== null) return;
    try { pagina.focus({ preventScroll: true }); } catch (e) { /* nada */ }
  }

  function pararEscritura() {
    if (escribiendo !== null) { window.clearTimeout(escribiendo); escribiendo = null; }
  }

  // Misión 2: la búsqueda se escribe sola en la barra, letra a letra, y luego sale la lista.
  // Mientras tanto no se atiende a otros toques (dura un segundo).
  function buscar(boton) {
    estado.vista = 'buscando';
    pintar();
    cuidarFoco(boton);
    function terminar() {
      escribiendo = null;
      estado.vista = 'resultados';
      pintar();
      acierto();
    }
    if (TF.sinMovimiento()) { terminar(); return; }
    var letras = 0;
    function otraLetra() {
      letras++;
      barraTexto.textContent = BUSQUEDA.slice(0, letras);
      escribiendo = window.setTimeout(letras < BUSQUEDA.length ? otraLetra : terminar, letras < BUSQUEDA.length ? 45 : 300);
    }
    escribiendo = window.setTimeout(otraLetra, 45);
  }

  pantalla.addEventListener('click', function (ev) {
    if (escribiendo !== null || !misiones.actual()) return;
    // Doble toque: justo tras un acierto, lo nuevo sale bajo el dedo. Ese segundo toque no cuenta.
    if (Date.now() - ultimoAcierto < MARGEN_DOBLE_TOQUE) return;

    var boton = ev.target.closest('[data-l6]');
    var que = boton ? boton.getAttribute('data-l6') : '';
    quitarCasi();

    if (que === 'barra' && misiones.es('barra')) {
      estado.vista = 'sugerencias';
      pintar();
      acierto();
    } else if (que === 'sugerencia' && misiones.es('buscar')) {
      if (boton.getAttribute('data-busqueda') === BUSQUEDA) buscar(boton);
      else casi(boton, 'Esa es otra. Elige «' + BUSQUEDA + '».');
    } else if (que === 'resultado' && misiones.es('abrir')) {
      if (boton.hasAttribute('data-anuncio')) {
        casi(boton, 'Ese es un anuncio. Busca el que no pone «Patrocinado».');
      } else {
        estado.vista = 'web';
        pintar();
        cuidarFoco(boton);
        acierto();
      }
    } else if (que === 'atras' && misiones.es('atras')) {
      estado.vista = 'resultados';
      pintar();
      acierto();
    } else if (que === 'mas' && misiones.es('nueva')) {
      estado.dos = true;
      pintar();
      acierto();
    } else if (que === 'cerrar' && misiones.es('cerrar')) {
      estado.dos = false;
      pintar();
      cuidarFoco(boton);
      acierto();
    } else {
      casi(boton);
    }
  });

  function reiniciar() {
    pararEscritura();
    estado = { vista: 'inicio', dos: false };
    ultimoAcierto = 0;
    quitarCasi();
    pintar();
    misiones.reiniciar();
  }

  pintar();

  // Dibujo animado del paso 4 (.l6-animado): el dedo sube 3 veces cuando el dibujo
  // entra en pantalla y se para. Así nada se mueve sin parar mientras se lee.
  var animados = document.querySelectorAll('.l6-animado');
  var CLASE_EN_MARCHA = 'l6-animado--en-marcha';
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
