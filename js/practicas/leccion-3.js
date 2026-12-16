/* ==========================================================================
   LECCIÓN 3 «La pantalla de inicio» — práctica «Un paseo por tu tablet»
   Una tablet de prueba con seis apps y los tres botones de abajo.
   Se comporta como una de verdad: cualquier app se abre, Atrás vuelve un paso,
   Inicio lleva al inicio y Recientes enseña las apps abiertas (se cierran
   subiéndolas con el dedo o con su botón «Cerrar»).
   Usa lo común: TF.crearMisiones, TF.el, TF.anunciar y TF.practicaTerminada.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l3-zona');
  var tablet = document.getElementById('l3-tablet');
  var pantalla = document.getElementById('l3-pantalla');
  var inicio = document.getElementById('l3-inicio');
  var recientes = document.getElementById('l3-recientes');
  var tarjetas = document.getElementById('l3-tarjetas');
  var vacio = document.getElementById('l3-vacio');
  if (!TF || !zona || !tablet || !pantalla || !inicio || !recientes || !tarjetas || !vacio) return;

  var APPS = {
    camara: 'Cámara', fotos: 'Fotos', mensajes: 'Mensajes',
    internet: 'Internet', ajustes: 'Ajustes', reloj: 'Reloj'
  };
  var MAX_ABIERTAS = 3;          // en Recientes caben tres tarjetas: la más antigua se cierra sola
  var PAUSA_DOBLE_TOQUE = 450;   // un segundo toque seguido en el mismo sitio no cuenta
  var MARGEN_ACIERTO = 800;      // igual que en TF.crearMisiones

  // Las capas de las apps (ya están en el HTML, escondidas)
  var capas = {};
  var lista = pantalla.querySelectorAll('.l3-app');
  for (var i = 0; i < lista.length; i++) capas[lista[i].getAttribute('data-vista')] = lista[i];

  // ESTADO de la tablet de prueba
  var vista = 'inicio';          // 'inicio', 'recientes' o el nombre de una app
  var abiertas = [];             // apps abiertas; la última es la más reciente
  var antes = 'inicio';          // lo que se veía antes de tocar Recientes
  var ultimoBoton = { cual: '', cuando: 0 };
  var sinToquesHasta = 0;        // tras cerrar o subir una tarjeta, se ignoran los toques un momento
  var ultimoAcierto = 0;

  // Las misiones. La pista cambia según lo que haya en pantalla (ver pistaAhora).
  // Textos cortos a propósito (pistas y «Casi» de unas 45 letras): así la caja de la misión
  // no se come media pantalla en un móvil. Las misiones 4 y 5 dicen también CON QUÉ botón:
  // al inicio se llega con dos botones, y para cerrar una app hay que pasar antes por Recientes.
  // Como esas dos ocupan dos líneas en un móvil, la felicitación que sale encima de ellas es de
  // una sola línea (unas 20 letras): así misión y tablet siguen cabiendo juntas en la pantalla.
  var MISIONES = [
    { id: 'camara', texto: 'Abre la app Cámara', pista: 'Busca el dibujo de una cámara de fotos.', hecho: '¡Muy bien! Has abierto la Cámara.' },
    { id: 'atras', texto: 'Vuelve atrás', pista: 'Toca el triángulo de abajo. Es el primero.', hecho: '¡Eso es! Has vuelto atrás.' },
    { id: 'fotos', texto: 'Abre la app Fotos', pista: 'Busca el dibujo de un paisaje con sol.', hecho: '¡Has abierto Fotos!' },
    { id: 'inicio', texto: 'Vuelve al inicio (el círculo)', pista: 'Toca el círculo. Está abajo, en el centro.', hecho: '¡Ya estás en el inicio!' },
    { id: 'cerrar', texto: 'Toca Recientes y cierra Fotos', pista: 'Recientes es el cuadrado de abajo, el último.', hecho: '¡Muy bien! Has cerrado Fotos.' }
  ];
  var PISTAS_DE_SALIDA = MISIONES.map(function (m) { return m.pista; });

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alTerminar: function () {
      TF.practicaTerminada(3, { alRepetir: reiniciar });
    }
  });

  function idMision() {
    var actual = misiones.actual();
    return actual ? actual.mision.id : null;
  }

  // La pista de la misión actual, según dónde esté ahora el usuario.
  // Así, en cualquier situación, la pista dice el paso siguiente.
  function pistaAhora(id) {
    if (id === 'camara' || id === 'fotos') {
      if (vista === 'inicio') return PISTAS_DE_SALIDA[id === 'camara' ? 0 : 2];
      if (vista === 'recientes') return 'Toca el círculo para ir al inicio.';
      return 'Toca el triángulo de abajo para volver.';
    }
    if (id === 'atras') {
      return vista === 'inicio' ? 'Abre una app y luego toca el triángulo.' : PISTAS_DE_SALIDA[1];
    }
    if (id === 'inicio') return PISTAS_DE_SALIDA[3];
    // Misión «cerrar»
    if (abiertas.indexOf('fotos') < 0) {
      return vista === 'inicio' ? 'Fotos está cerrada. Tócala para abrirla.' : 'Fotos está cerrada. Ve al inicio y ábrela.';
    }
    if (vista === 'recientes') return 'Sube Fotos con el dedo. O toca «Cerrar».';
    return PISTAS_DE_SALIDA[4];
  }

  function ponerPista() {
    var actual = misiones.actual();
    if (actual) actual.mision.pista = pistaAhora(actual.mision.id);
  }

  function completar() {
    ultimoAcierto = Date.now();
    misiones.completar();
    ponerPista();                          // la pista de la misión nueva
  }

  // «Casi. Prueba otra vez.» con un texto propio o, si no se pasa ninguno, con la pista
  // de la misión (que ya dice el paso siguiente: ver ponerPista).
  function casi(texto) { return misiones.casi(texto); }

  // Un paso bien dado que todavía no termina la misión: se enseña el paso siguiente.
  function guiar() {
    if (Date.now() - ultimoAcierto < MARGEN_ACIERTO) return;   // no tapar la felicitación
    misiones.pista();
  }


  /* PINTAR LA PANTALLA ---------------------------------------------------- */

  function usar(app, clase) {
    var ref = '#l3-i-' + app;
    return '<svg class="' + clase + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="' + ref + '" xlink:href="' + ref + '"></use></svg>';
  }

  function crearTarjeta(app) {
    var nombre = APPS[app];
    return TF.el('div', { class: 'l3-tarjeta', 'data-tarjeta': app }, [
      TF.el('button', {
        type: 'button', class: 'l3-tarjeta__abrir', 'data-abrir': app, 'aria-label': 'Abrir ' + nombre,
        html: usar(app, 'l3-tarjeta__icono') + '<span class="l3-tarjeta__nombre">' + nombre + '</span>'
      }),
      TF.el('button', {
        type: 'button', class: 'l3-tarjeta__cerrar', 'data-cerrar': app, 'aria-label': 'Cerrar ' + nombre,
        html: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg><span>Cerrar</span>'
      })
    ]);
  }

  function pintarTarjetas() {
    TF.vaciar(tarjetas);
    for (var k = abiertas.length - 1; k >= 0; k--) tarjetas.appendChild(crearTarjeta(abiertas[k]));   // la más reciente, primero
    tarjetas.hidden = abiertas.length === 0;
    vacio.hidden = abiertas.length > 0;
  }

  function nombresAbiertas() {
    var nombres = [];
    for (var k = abiertas.length - 1; k >= 0; k--) nombres.push(APPS[abiertas[k]]);
    return nombres.join(', ');
  }

  // Si el foco del teclado estaba en algo que ya no se ve, pasa a la pantalla
  // (así el tabulador sigue por los botones de abajo y no vuelve al principio de la página).
  function cuidarFoco(teniaFoco) {
    if (!teniaFoco) return;
    var foco = document.activeElement;
    if (foco && foco !== document.body && pantalla.contains(foco) && foco.getBoundingClientRect().width > 0) return;
    try { pantalla.focus({ preventScroll: true }); } catch (e) { /* no pasa nada */ }
  }

  function mostrar(nueva, callado) {
    var teniaFoco = pantalla.contains(document.activeElement);
    vista = nueva;
    inicio.hidden = vista !== 'inicio';
    for (var app in capas) {
      if (Object.prototype.hasOwnProperty.call(capas, app)) capas[app].hidden = vista !== app;
    }
    recientes.hidden = vista !== 'recientes';
    if (vista === 'recientes') pintarTarjetas();
    pantalla.setAttribute('data-vista', vista);
    cuidarFoco(teniaFoco);
    if (callado) return;
    if (vista === 'inicio') TF.anunciar('Pantalla de inicio.');
    else if (vista === 'recientes') TF.anunciar(abiertas.length ? 'Apps abiertas: ' + nombresAbiertas() + '.' : 'No hay ninguna app abierta.');
    else TF.anunciar('Se ha abierto ' + APPS[vista] + '.');
  }


  /* LO QUE SE PUEDE HACER EN LA TABLET ------------------------------------ */

  function abrir(app, desdeTarjeta) {
    var desde = vista;
    abiertas = abiertas.filter(function (a) { return a !== app; });
    abiertas.push(app);
    while (abiertas.length > MAX_ABIERTAS) abiertas.shift();
    mostrar(app);
    responder('abrir', { app: app, desde: desde, desdeTarjeta: !!desdeTarjeta });
  }

  function volverDeRecientes() {
    return antes !== 'inicio' && abiertas.indexOf(antes) >= 0 ? antes : 'inicio';
  }

  function pulsarBoton(cual) {
    var ahora = Date.now();
    if (cual === ultimoBoton.cual && ahora - ultimoBoton.cuando < PAUSA_DOBLE_TOQUE) return;   // doble toque
    ultimoBoton = { cual: cual, cuando: ahora };
    var desde = vista;
    if (cual === 'inicio') {
      if (desde !== 'inicio') mostrar('inicio');
    } else if (desde === 'recientes') {              // Atrás o Recientes, con Recientes a la vista: se vuelve
      mostrar(volverDeRecientes());
    } else if (cual === 'atras') {
      if (desde !== 'inicio') mostrar('inicio');
    } else {
      antes = desde;
      mostrar('recientes');
    }
    responder(cual, { desde: desde });
  }

  function cerrar(app) {
    if (abiertas.indexOf(app) < 0) return;
    abiertas = abiertas.filter(function (a) { return a !== app; });
    sinToquesHasta = Date.now() + PAUSA_DOBLE_TOQUE;
    var tarjeta = tarjetas.querySelector('[data-tarjeta="' + app + '"]');
    var teniaFoco = tarjetas.contains(document.activeElement);
    if (tarjeta) {                                    // la tarjeta se va volando hacia arriba
      tarjeta.classList.remove('l3-tarjeta--mueve');
      tarjeta.classList.add('l3-tarjeta--sale');
      tarjeta.style.transform = 'translateY(-140%)';
      tarjeta.style.opacity = '0';
    }
    window.setTimeout(function () {
      if (vista !== 'recientes') return;
      pintarTarjetas();
      if (teniaFoco) {
        var otro = tarjetas.querySelector('.l3-tarjeta__cerrar');
        try { (otro || pantalla).focus({ preventScroll: true }); } catch (e) { /* no pasa nada */ }
      }
    }, TF.sinMovimiento() ? 0 : 230);
    TF.anunciar('Se ha cerrado ' + APPS[app] + '.');
    responder('cerrar', { app: app, desde: vista });
  }


  /* QUÉ SE LE DICE AL USUARIO --------------------------------------------- */

  // Se llama después de cada cosa que hace el usuario, con la pantalla ya cambiada.
  // gesto: 'abrir', 'atras', 'inicio', 'recientes', 'cerrar' o 'corto' (subió poco la tarjeta).
  function responder(gesto, d) {
    var id = idMision();
    if (!id) return;                                  // ya terminó: puede seguir jugando
    ponerPista();
    var nombre = d.app ? APPS[d.app] : '';
    var seHaMovido = d.desde !== vista;

    if (id === 'camara' || id === 'fotos') {
      if (gesto === 'abrir' && d.app === id) completar();
      else if (gesto === 'abrir') casi('Esa es ' + nombre + '. Vuelve con el triángulo.');
      else if (gesto === 'recientes' && vista === 'recientes') casi('Son las apps abiertas. Toca el círculo.');
      else if (vista === 'inicio' && seHaMovido && gesto !== 'cerrar') guiar();   // ya está en el inicio: a buscarla
      else casi();

    } else if (id === 'atras') {
      if (gesto === 'atras' && seHaMovido) completar();
      else if (gesto === 'abrir') guiar();
      else if (gesto === 'inicio' && seHaMovido) casi('Ese es el círculo. Abre una app y toca el triángulo.');
      else if (gesto === 'recientes' && vista === 'recientes') casi('Ese es el cuadrado. Toca el triángulo.');
      else casi();

    } else if (id === 'inicio') {
      if (gesto === 'inicio') completar();
      else if (gesto === 'atras' && vista === 'inicio' && seHaMovido) casi('Ese es Atrás. Ahora toca el círculo.');
      else if (gesto === 'abrir') guiar();
      else casi();

    } else {                                          // misión «cerrar»
      var fotosAbierta = abiertas.indexOf('fotos') >= 0;
      if (gesto === 'cerrar' && d.app === 'fotos') completar();
      else if (gesto === 'cerrar' && fotosAbierta) casi('Has cerrado ' + nombre + '. Ahora cierra Fotos.');
      else if (gesto === 'corto') casi('Súbela un poco más. O toca «Cerrar».');
      else if (gesto === 'recientes' && vista === 'recientes') guiar();
      else if (gesto === 'abrir' && d.desdeTarjeta) casi('Se ha abierto ' + nombre + '. Toca el cuadrado.');
      else if (gesto === 'abrir') guiar();
      else if (!fotosAbierta && vista === 'inicio' && seHaMovido) guiar();   // ha ido al inicio a por Fotos
      else casi();
    }
  }


  /* TOQUES ---------------------------------------------------------------- */

  inicio.addEventListener('click', function (ev) {
    var boton = ev.target.closest('[data-app]');
    if (boton) abrir(boton.getAttribute('data-app'), false);
  });

  tablet.addEventListener('click', function (ev) {
    var boton = ev.target.closest('[data-nav]');
    if (boton) pulsarBoton(boton.getAttribute('data-nav'));
  });

  // Tarjetas de Recientes: un toque en la tarjeta abre la app; «Cerrar» la cierra.
  // (En fase de captura, para poder parar el clic que llega justo después de arrastrar.)
  tarjetas.addEventListener('click', function (ev) {
    if (Date.now() < sinToquesHasta) { ev.stopPropagation(); ev.preventDefault(); return; }
    var botonCerrar = ev.target.closest('[data-cerrar]');
    var botonAbrir = ev.target.closest('[data-abrir]');
    if (botonCerrar) cerrar(botonCerrar.getAttribute('data-cerrar'));
    else if (botonAbrir) abrir(botonAbrir.getAttribute('data-abrir'), true);
  }, true);

  // Subir una tarjeta con el dedo o con el ratón (Pointer Events).
  var arrastre = null;           // { tarjeta, app, puntero, x0, y0, dy, movido }

  function devolver(tarjeta) {                         // la tarjeta vuelve a su sitio
    tarjeta.classList.remove('l3-tarjeta--mueve');
    tarjeta.style.transform = '';
    tarjeta.style.opacity = '';
  }

  tarjetas.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (arrastre) { devolver(arrastre.tarjeta); arrastre = null; }   // un arrastre que se quedó a medias
    var tarjeta = ev.target.closest('.l3-tarjeta');
    if (!tarjeta || tarjeta.classList.contains('l3-tarjeta--sale')) return;
    arrastre = { tarjeta: tarjeta, app: tarjeta.getAttribute('data-tarjeta'), puntero: ev.pointerId, x0: ev.clientX, y0: ev.clientY, dy: 0, movido: false };
  });

  document.addEventListener('pointermove', function (ev) {
    var a = arrastre;
    if (!a || ev.pointerId !== a.puntero) return;
    var dx = ev.clientX - a.x0;
    var dy = ev.clientY - a.y0;
    if (!a.movido && Math.abs(dx) < 8 && Math.abs(dy) < 8) return;   // un dedo que tiembla no es arrastrar
    a.movido = true;
    a.dy = dy;
    var alto = a.tarjeta.offsetHeight || 1;
    a.tarjeta.classList.add('l3-tarjeta--mueve');
    a.tarjeta.style.transform = 'translateY(' + Math.round(dy < 0 ? dy : dy * 0.15) + 'px)';   // hacia abajo casi no se deja
    a.tarjeta.style.opacity = dy < 0 ? String(Math.max(0.4, 1 + dy / (alto * 1.3))) : '';
  });

  function soltar(ev) {
    var a = arrastre;
    if (!a || ev.pointerId !== a.puntero) return;
    arrastre = null;
    if (!a.movido) return;                             // fue un toque: se encarga el «click»
    sinToquesHasta = Date.now() + PAUSA_DOBLE_TOQUE;   // el clic que llega tras arrastrar no cuenta
    var umbral = Math.max(36, a.tarjeta.offsetHeight * 0.25);
    if (ev.type === 'pointerup' && a.dy <= -umbral) {
      cerrar(a.app);
      return;
    }
    devolver(a.tarjeta);
    if (ev.type === 'pointerup' && a.dy < -8) responder('corto', { desde: vista });
  }
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', soltar);


  /* VOLVER A EMPEZAR ------------------------------------------------------ */

  function reiniciar() {
    abiertas = [];
    antes = 'inicio';
    arrastre = null;
    ultimoBoton = { cual: '', cuando: 0 };
    sinToquesHasta = 0;
    ultimoAcierto = 0;
    mostrar('inicio', true);
    for (var k = 0; k < MISIONES.length; k++) MISIONES[k].pista = PISTAS_DE_SALIDA[k];
    misiones.reiniciar();
  }

  mostrar('inicio', true);
})();
