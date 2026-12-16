/* ==========================================================================
   LECCIÓN 2 «Los gestos» — práctica «Gimnasio de dedos»
   Cinco misiones, una por gesto: tocar, mantener pulsado, deslizar, arrastrar
   y pellizcar. Solo se ve el ejercicio de la misión actual.
   Usa lo común: TF.crearMisiones, TF.icono, TF.el y TF.practicaTerminada.

   Cómo se puede hacer cada gesto:
   - Con el dedo o con el ratón: Pointer Events (cada pieza que se toca, se mantiene, se desliza,
     se arrastra o se pellizca lleva touch-action: none; el resto de la zona, no).
   - Con el teclado: Intro o espacio (mantenido, en el botón que se llena) y las flechas.
   - El pellizco no existe con ratón: por eso están los botones «Más grande» y «Más pequeño».
   - Un «click» que llega sin puntero (teclado, lector de pantalla o un navegador
     antiguo sin Pointer Events) hace el gesto solo: así nadie se queda atascado.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l2-zona');
  var gimnasio = document.getElementById('l2-gimnasio');
  if (!TF || !zona || !gimnasio) return;

  var estrella = document.getElementById('l2-estrella');
  var pulsadorCaja = document.getElementById('l2-pulsador-caja');
  var pulsador = document.getElementById('l2-pulsador');
  var relleno = document.getElementById('l2-relleno');
  var pulsadorTexto = document.getElementById('l2-pulsador-texto');
  var album = document.getElementById('l2-album');
  var carta = document.getElementById('l2-carta');
  var cuenta = document.getElementById('l2-cuenta');
  var campo = document.getElementById('l2-campo');
  var cesta = document.getElementById('l2-cesta');
  var pelota = document.getElementById('l2-pelota');
  var lupa = document.getElementById('l2-lupa');
  var lupaFoto = document.getElementById('l2-lupa-foto');
  var botonMas = document.getElementById('l2-mas');
  var botonMenos = document.getElementById('l2-menos');
  var teclas = document.getElementById('l2-teclas');
  var ejercicios = gimnasio.querySelectorAll('.l2-ejercicio');

  // Medidas generosas: manos que tiemblan y dedos pequeños.
  var TOQUE_LARGO = 800;        // ms: un toque que dura más ya no es «tocar», es «mantener pulsado»
  var TIEMPO_PULSAR = 1000;     // ms con el dedo quieto para llenar el botón
  var PAUSA = 900;              // ms que se ve el ejercicio ya hecho antes de pasar al siguiente
  var CASI_NADA = 12;           // px: menos que esto es un toque, no un movimiento
  var TEMBLOR = 30;             // px que puede moverse el dedo en la estrella y seguir siendo un toque
  var DESLIZAR_MIN = 50;        // px hacia un lado para pasar la foto
  var MARGEN_CESTA = 18;        // px de más alrededor de la cesta que también valen
  var PASO_TECLA = 28;          // px que avanza la pelota con cada flecha
  var ZOOM_META = 1.4;          // tamaño que hay que alcanzar (1 = tamaño normal)
  var ZOOM_MAX = 2.6;

  // Textos cortos a propósito: así la caja de la misión no se come media pantalla en un móvil.
  var MISIONES = [
    { id: 'tocar', texto: 'Toca la estrella', pista: 'Da un toque corto con un dedo, encima de la estrella.' },
    { id: 'mantener', texto: 'Mantén pulsado el botón', pista: 'Pon el dedo en el botón y no lo levantes hasta que se llene.' },
    { id: 'deslizar', texto: 'Desliza la foto a un lado', pista: 'Pon el dedo en la foto y muévelo hacia un lado, sin levantarlo.' },
    { id: 'arrastrar', texto: 'Arrastra la pelota a la cesta', pista: 'Pon el dedo en la pelota y llévala a la cesta sin levantarlo.' },
    { id: 'pellizcar', texto: 'Haz la foto más grande', pista: 'Pon dos dedos juntos en la foto y sepáralos.' }
  ];
  // Sin pantalla táctil no se puede pellizcar: la pista manda directamente a los botones.
  var hayTacto = true;
  try { hayTacto = ('maxTouchPoints' in navigator) ? navigator.maxTouchPoints > 0 : ('ontouchstart' in window); } catch (e) { hayTacto = true; }
  if (!hayTacto) MISIONES[4].pista = 'Con ratón no se puede pellizcar. Usa el botón «Más grande».';

  // Lo que se ve debajo de la zona de juego cuando alguien usa el teclado.
  var TECLAS = {
    mantener: 'Con el teclado: mantén pulsada la barra espaciadora.',
    deslizar: 'Con el teclado: pulsa la flecha derecha.',
    arrastrar: 'Con el teclado: mueve la pelota con las flechas.'
  };
  // La pieza principal de cada ejercicio (para llevarle el foco del teclado).
  var PIEZAS = { tocar: estrella, mantener: pulsador, deslizar: carta, arrastrar: pelota, pellizcar: botonMas };

  var bloqueado = false;        // true entre un acierto y el ejercicio siguiente
  var reloj = null;
  var esperas = 0;
  var ultimoPuntero = 0;        // cuándo hubo el último toque o clic de ratón en la zona
  var ultimoCambio = 0;         // cuándo se cambió de ejercicio
  var conTeclado = false;

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alTerminar: function () {
      TF.practicaTerminada(2, { alRepetir: reiniciar });
    }
  });


  /* UTILIDADES ------------------------------------------------------------ */

  // «Casi» con un texto propio, que dice qué ha faltado. (Lo común esconde solo el botón
  // «Dame una pista» mientras el mensaje está a la vista, y sujeta la zona de juego.)
  function casi(texto) { return misiones.casi(texto); }

  function puedo(id) { return !bloqueado && misiones.es(id); }
  function entre(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function botonPrincipal(ev) { return ev.pointerType !== 'mouse' || ev.button === 0; }
  function capturar(elemento, ev) {
    try { elemento.setPointerCapture(ev.pointerId); } catch (e) { /* no pasa nada */ }
  }
  // true si el «click» no viene de un dedo ni de un ratón (teclado, lector de pantalla…).
  function clicSinPuntero() { return Date.now() - ultimoPuntero > 700; }

  function marcar(elemento) {
    if (elemento.querySelector('.l2-marca')) return;
    elemento.appendChild(TF.el('span', { class: 'l2-marca', 'aria-hidden': 'true', html: TF.icono('check') }));
  }
  function quitarMarcas() {
    var marcas = gimnasio.querySelectorAll('.l2-marca');
    for (var i = 0; i < marcas.length; i++) marcas[i].parentNode.removeChild(marcas[i]);
  }

  function pintarTeclas() {
    var actual = misiones.actual();
    var texto = (conTeclado && actual && !bloqueado) ? (TECLAS[actual.mision.id] || '') : '';
    teclas.textContent = texto;
    teclas.hidden = !texto;
  }

  // Enseña solo el ejercicio «id». Si el foco del teclado estaba dentro, lo lleva a la pieza nueva.
  function mostrar(id) {
    var teniaFoco = gimnasio.contains(document.activeElement);
    for (var i = 0; i < ejercicios.length; i++) {
      ejercicios[i].hidden = ejercicios[i].getAttribute('data-ejercicio') !== id;
    }
    ultimoCambio = Date.now();
    pintarTeclas();
    if (teniaFoco && PIEZAS[id]) {
      try { PIEZAS[id].focus({ preventScroll: true }); } catch (e) { /* nada */ }
    }
  }

  // Misión conseguida: se felicita y, tras una pausa corta, sale el ejercicio siguiente.
  // La pausa deja ver lo que ha pasado y evita que un doble toque caiga en la pieza nueva.
  function acierto(texto) {
    bloqueado = true;
    pintarTeclas();
    misiones.completar(texto);
    if (misiones.terminado()) return;                 // era la última: el final lo pone alTerminar
    window.clearTimeout(reloj);
    esperas = 0;
    reloj = window.setTimeout(cambiar, PAUSA);
  }
  function cambiar() {
    // Si el dedo sigue apoyado en el botón, se espera un poco más (2 segundos como mucho).
    if (pulso.sujeto && esperas < 8) { esperas++; reloj = window.setTimeout(cambiar, 250); return; }
    var actual = misiones.actual();
    if (!actual) return;
    bloqueado = false;
    mostrar(actual.mision.id);
  }


  /* 1. TOCAR: la estrella ------------------------------------------------- */

  // Se mide cuánto dura el toque. Corto: conseguido. Largo: eso ya es «mantener pulsado»,
  // y en una tablet de verdad haría otra cosa; se explica con calma.
  // (Además, tras un toque largo con el dedo muchos navegadores no mandan «click».)
  // También se mide cuánto se mueve el dedo: un pulso que tiembla sigue siendo un toque; si se
  // va lejos, se explica. (La estrella lleva touch-action: none: sin eso, el navegador toma el
  // dedo que se mueve por un intento de desplazar la página y el toque se queda sin respuesta.)
  var toque = { puntero: null, t0: 0, x0: 0, y0: 0, resuelto: 0 };

  function tocarEstrella() {
    estrella.classList.add('l2-estrella--hecha');
    marcar(estrella);
    acierto('¡Eso es tocar!');
  }
  estrella.addEventListener('pointerdown', function (ev) {
    if (!botonPrincipal(ev)) return;
    toque.puntero = ev.pointerId;
    toque.t0 = Date.now();
    toque.x0 = ev.clientX;
    toque.y0 = ev.clientY;
    capturar(estrella, ev);
  });
  estrella.addEventListener('pointerup', function (ev) {
    if (ev.pointerId !== toque.puntero) return;
    toque.puntero = null;
    toque.resuelto = Date.now();
    if (!puedo('tocar')) return;
    var dx = ev.clientX - toque.x0;
    var dy = ev.clientY - toque.y0;
    if (Math.sqrt(dx * dx + dy * dy) > TEMBLOR) casi('No muevas el dedo. Toca y levántalo enseguida.');
    else if (Date.now() - toque.t0 >= TOQUE_LARGO) casi('Ese toque ha sido largo. Toca y levanta el dedo enseguida.');
    else tocarEstrella();
  });
  estrella.addEventListener('pointercancel', function (ev) {
    if (ev.pointerId === toque.puntero) toque.puntero = null;
  });
  estrella.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (Date.now() - toque.resuelto < 700) return;                // ese toque ya está contado
    if (puedo('tocar')) tocarEstrella();                          // teclado, lector de pantalla…
  });


  /* 2. MANTENER PULSADO: el botón se llena en un segundo ------------------- */

  var pulso = { activo: false, sujeto: false, puntero: null, tecla: false, t0: 0, raf: 0, reloj: null, ultimaTecla: 0 };

  function pintarRelleno() {
    if (!pulso.activo) return;
    var parte = Math.min(1, (Date.now() - pulso.t0) / TIEMPO_PULSAR);
    relleno.style.transform = 'scaleY(' + parte + ')';
    if (parte < 1 && window.requestAnimationFrame) pulso.raf = window.requestAnimationFrame(pintarRelleno);
  }
  function empezarPulso() {
    pulso.activo = true;
    pulso.t0 = Date.now();
    relleno.classList.remove('l2-pulsador__relleno--vaciar');
    pulsador.classList.add('l2-pulsador--pulsando');
    pulsadorTexto.textContent = 'No sueltes…';
    pintarRelleno();
    pulso.reloj = window.setTimeout(llenarPulso, TIEMPO_PULSAR);
  }
  function pararPulso() {
    pulso.activo = false;
    window.clearTimeout(pulso.reloj);
    if (pulso.raf && window.cancelAnimationFrame) window.cancelAnimationFrame(pulso.raf);
    pulsador.classList.remove('l2-pulsador--pulsando');
  }
  function llenarPulso() {
    if (!pulso.activo) return;
    pararPulso();
    relleno.style.transform = 'scaleY(1)';
    pulsador.classList.add('l2-pulsador--lleno');
    pulsadorTexto.textContent = '¡Lleno!';
    marcar(pulsadorCaja);
    acierto('¡Eso es mantener pulsado!');
  }
  // Se ha soltado antes de tiempo: el botón se vacía y se anima a probar otra vez.
  function soltarPulso(conAviso) {
    if (!pulso.activo) return;
    pararPulso();
    relleno.classList.add('l2-pulsador__relleno--vaciar');
    relleno.style.transform = 'scaleY(0)';
    pulsadorTexto.textContent = 'Mantén pulsado';
    if (conAviso) casi('No levantes el dedo todavía. Espera a que se llene.');
  }
  function reiniciarPulso() {
    pararPulso();
    pulso.sujeto = false;
    pulso.puntero = null;
    pulso.tecla = false;
    relleno.classList.remove('l2-pulsador__relleno--vaciar');
    relleno.style.transform = 'scaleY(0)';
    pulsador.classList.remove('l2-pulsador--lleno');
    pulsadorTexto.textContent = 'Mantén pulsado';
  }

  pulsador.addEventListener('pointerdown', function (ev) {
    if (!botonPrincipal(ev) || pulso.puntero !== null) return;
    pulso.puntero = ev.pointerId;
    pulso.sujeto = true;
    capturar(pulsador, ev);
    if (puedo('mantener') && !pulso.activo) empezarPulso();
  });
  function finPunteroPulso(ev) {
    if (ev.pointerId !== pulso.puntero) return;
    pulso.puntero = null;
    pulso.sujeto = false;
    soltarPulso(true);
  }
  pulsador.addEventListener('pointerup', finPunteroPulso);
  pulsador.addEventListener('pointercancel', finPunteroPulso);

  function esTeclaDePulsar(ev) { return ev.key === ' ' || ev.key === 'Spacebar' || ev.key === 'Enter'; }
  pulsador.addEventListener('keydown', function (ev) {
    if (!esTeclaDePulsar(ev)) return;
    ev.preventDefault();
    pulso.ultimaTecla = Date.now();
    if (ev.repeat || pulso.tecla || pulso.activo || !puedo('mantener')) return;
    pulso.tecla = true;
    empezarPulso();
  });
  pulsador.addEventListener('keyup', function (ev) {
    if (!esTeclaDePulsar(ev)) return;
    ev.preventDefault();
    pulso.ultimaTecla = Date.now();
    if (!pulso.tecla) return;
    pulso.tecla = false;
    soltarPulso(true);
  });
  pulsador.addEventListener('blur', function () {
    if (pulso.tecla) { pulso.tecla = false; soltarPulso(false); }
  });
  pulsador.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (!clicSinPuntero() || Date.now() - pulso.ultimaTecla < 700) return;
    if (puedo('mantener') && !pulso.activo) empezarPulso();      // sin puntero ni teclado: se llena solo
  });


  /* 3. DESLIZAR: la foto de arriba se va hacia un lado ---------------------- */

  var desliz = { puntero: null, x0: 0, y0: 0, dx: 0, dy: 0 };

  function ponerCarta(dx) {
    carta.style.transform = dx ? 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)' : '';
  }
  function pasarFoto(lado) {
    carta.classList.remove('l2-foto--vuelve', 'l2-foto--cogida');
    carta.classList.add('l2-foto--sale');
    carta.style.transform = 'translateX(' + (lado * 150) + '%) rotate(' + (lado * 14) + 'deg)';
    cuenta.textContent = 'Foto 2 de 2';
    marcar(album);
    acierto('¡Eso es deslizar!');
  }
  function reiniciarCarta() {
    desliz.puntero = null;
    carta.classList.remove('l2-foto--vuelve', 'l2-foto--cogida', 'l2-foto--sale');
    carta.style.transform = '';
    cuenta.textContent = 'Foto 1 de 2';
  }

  carta.addEventListener('pointerdown', function (ev) {
    if (!botonPrincipal(ev) || desliz.puntero !== null || !puedo('deslizar')) return;
    desliz.puntero = ev.pointerId;
    desliz.x0 = ev.clientX;
    desliz.y0 = ev.clientY;
    desliz.dx = 0;
    desliz.dy = 0;
    carta.classList.remove('l2-foto--vuelve');
    carta.classList.add('l2-foto--cogida');
    capturar(carta, ev);
  });
  carta.addEventListener('pointermove', function (ev) {
    if (ev.pointerId !== desliz.puntero) return;
    desliz.dx = ev.clientX - desliz.x0;
    desliz.dy = ev.clientY - desliz.y0;
    ponerCarta(desliz.dx);
  });
  function finDesliz(ev) {
    if (ev.pointerId !== desliz.puntero) return;
    var cancelado = ev.type === 'pointercancel';
    var dx = desliz.dx;
    var dy = desliz.dy;
    desliz.puntero = null;
    carta.classList.remove('l2-foto--cogida');
    if (!puedo('deslizar')) return;
    if (!cancelado && Math.abs(dx) >= DESLIZAR_MIN) { pasarFoto(dx > 0 ? 1 : -1); return; }
    carta.classList.add('l2-foto--vuelve');                      // no ha llegado: la foto vuelve a su sitio
    ponerCarta(0);
    if (cancelado) return;
    if (Math.abs(dx) >= CASI_NADA) casi('Un poco más lejos. Mueve el dedo hacia un lado.');
    else if (Math.abs(dy) >= 2 * CASI_NADA) casi('Mejor hacia un lado: a la derecha o a la izquierda.');
    else casi('No basta con tocar. Mueve el dedo hacia un lado.');
  }
  carta.addEventListener('pointerup', finDesliz);
  carta.addEventListener('pointercancel', finDesliz);
  carta.addEventListener('keydown', function (ev) {
    var lado = (ev.key === 'ArrowRight' || ev.key === 'Right') ? 1 : ((ev.key === 'ArrowLeft' || ev.key === 'Left') ? -1 : 0);
    if (!lado) return;
    ev.preventDefault();
    if (puedo('deslizar')) pasarFoto(lado);
  });
  carta.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (clicSinPuntero() && puedo('deslizar')) pasarFoto(-1);
  });


  /* 4. ARRASTRAR: la pelota va con el dedo hasta la cesta ------------------- */

  var bola = { puntero: null, x: 0, y: 0, x0: 0, y0: 0, px: 0, py: 0, movido: 0, lim: null, dentro: false };

  // Cuánto puede moverse la pelota sin salirse del campo.
  function limites() {
    var c = campo.getBoundingClientRect();
    var p = pelota.getBoundingClientRect();
    var izq = p.left - bola.x;
    var arriba = p.top - bola.y;
    return { minX: c.left - izq, maxX: c.right - p.width - izq, minY: c.top - arriba, maxY: c.bottom - p.height - arriba };
  }
  function sobreCesta() {
    var p = pelota.getBoundingClientRect();
    var c = cesta.getBoundingClientRect();
    var cx = p.left + p.width / 2;
    var cy = p.top + p.height / 2;
    return cx > c.left - MARGEN_CESTA && cx < c.right + MARGEN_CESTA && cy > c.top - MARGEN_CESTA && cy < c.bottom + MARGEN_CESTA;
  }
  function ponerPelota(x, y) {
    var lim = bola.lim || limites();
    bola.x = entre(x, lim.minX, lim.maxX);
    bola.y = entre(y, lim.minY, lim.maxY);
    pelota.style.transform = 'translate(' + bola.x + 'px, ' + bola.y + 'px)';
  }
  // Deja la pelota en el centro de la cesta.
  function meterEnCesta(suave) {
    var p = pelota.getBoundingClientRect();
    var c = cesta.getBoundingClientRect();
    pelota.classList.toggle('l2-pelota--suave', !!suave);
    bola.x += (c.left + c.width / 2) - (p.left + p.width / 2);
    bola.y += (c.top + c.height * 0.36) - (p.top + p.height / 2);
    pelota.style.transform = 'translate(' + bola.x + 'px, ' + bola.y + 'px)';
  }
  function encestar() {
    bola.dentro = true;
    bola.lim = null;
    pelota.classList.remove('l2-pelota--cogida');
    pelota.classList.add('l2-pelota--dentro');
    cesta.classList.remove('l2-cesta--cerca');
    cesta.classList.add('l2-cesta--llena');
    meterEnCesta(true);
    marcar(cesta);
    acierto('¡Eso es arrastrar!');
  }
  function reiniciarPelota() {
    bola.puntero = null;
    bola.x = 0;
    bola.y = 0;
    bola.lim = null;
    bola.dentro = false;
    pelota.classList.remove('l2-pelota--cogida', 'l2-pelota--dentro', 'l2-pelota--suave');
    pelota.style.transform = '';
    cesta.classList.remove('l2-cesta--cerca', 'l2-cesta--llena');
  }

  pelota.addEventListener('pointerdown', function (ev) {
    if (!botonPrincipal(ev) || bola.puntero !== null || !puedo('arrastrar')) return;
    bola.puntero = ev.pointerId;
    bola.px = ev.clientX;
    bola.py = ev.clientY;
    bola.x0 = bola.x;
    bola.y0 = bola.y;
    bola.movido = 0;
    bola.lim = limites();
    pelota.classList.remove('l2-pelota--suave');
    pelota.classList.add('l2-pelota--cogida');
    capturar(pelota, ev);
  });
  pelota.addEventListener('pointermove', function (ev) {
    if (ev.pointerId !== bola.puntero) return;
    var dx = ev.clientX - bola.px;
    var dy = ev.clientY - bola.py;
    bola.movido = Math.max(bola.movido, Math.sqrt(dx * dx + dy * dy));
    ponerPelota(bola.x0 + dx, bola.y0 + dy);
    cesta.classList.toggle('l2-cesta--cerca', sobreCesta());
  });
  function finArrastre(ev) {
    if (ev.pointerId !== bola.puntero) return;
    bola.puntero = null;
    bola.lim = null;
    pelota.classList.remove('l2-pelota--cogida');
    if (!puedo('arrastrar')) return;
    if (sobreCesta()) { encestar(); return; }
    cesta.classList.remove('l2-cesta--cerca');
    if (ev.type === 'pointercancel') return;
    // La pelota se queda donde se ha soltado: se puede volver a coger desde ahí.
    if (bola.movido < CASI_NADA) misiones.casi();
    else casi('Aún no ha llegado. Cógela otra vez y llévala hasta la cesta.');
  }
  pelota.addEventListener('pointerup', finArrastre);
  pelota.addEventListener('pointercancel', finArrastre);
  pelota.addEventListener('keydown', function (ev) {
    var dx = 0;
    var dy = 0;
    if (ev.key === 'ArrowRight' || ev.key === 'Right') dx = PASO_TECLA;
    else if (ev.key === 'ArrowLeft' || ev.key === 'Left') dx = -PASO_TECLA;
    else if (ev.key === 'ArrowDown' || ev.key === 'Down') dy = PASO_TECLA;
    else if (ev.key === 'ArrowUp' || ev.key === 'Up') dy = -PASO_TECLA;
    else return;
    ev.preventDefault();
    if (!puedo('arrastrar')) return;
    pelota.classList.remove('l2-pelota--suave');
    bola.lim = limites();
    ponerPelota(bola.x + dx, bola.y + dy);
    bola.lim = null;
    if (sobreCesta()) encestar();
  });
  pelota.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (clicSinPuntero() && puedo('arrastrar')) encestar();
  });

  // Si cambia el ancho de la ventana (al girar la tablet), la pelota vuelve a un sitio seguro.
  var anchoVentana = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === anchoVentana) return;
    anchoVentana = window.innerWidth;
    if (bola.dentro) { if (!campo.parentNode.hidden) meterEnCesta(false); }
    else if (bola.puntero === null) { bola.x = 0; bola.y = 0; pelota.style.transform = ''; }
  });


  /* 5. PELLIZCAR: dos dedos que se separan agrandan la foto ----------------- */

  var zoom = { escala: 1, tope: 1, dedos: {}, cuantos: 0, d0: 0, e0: 1, dos: false, cerro: false, tipo: '', reloj: null };

  function ponerZoom(escala, suave) {
    zoom.escala = entre(escala, 1, ZOOM_MAX);
    lupaFoto.classList.toggle('l2-lupa__foto--suave', !!suave);
    lupaFoto.style.transform = zoom.escala === 1 ? '' : 'scale(' + zoom.escala + ')';
  }
  function ganarZoom(texto) {
    marcar(lupa);
    acierto(texto);
  }
  function distancia() {
    var p = [];
    for (var id in zoom.dedos) if (Object.prototype.hasOwnProperty.call(zoom.dedos, id)) p.push(zoom.dedos[id]);
    if (p.length < 2) return 0;
    var dx = p[0].x - p[1].x;
    var dy = p[0].y - p[1].y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function reiniciarZoom() {
    window.clearTimeout(zoom.reloj);
    zoom.dedos = {};
    zoom.cuantos = 0;
    zoom.dos = false;
    zoom.cerro = false;
    zoom.tope = 1;
    ponerZoom(1, false);
  }

  lupa.addEventListener('pointerdown', function (ev) {
    if (!botonPrincipal(ev) || !puedo('pellizcar')) return;
    if (zoom.cuantos === 0) { zoom.dos = false; zoom.cerro = false; zoom.tope = zoom.escala; }
    if (!zoom.dedos[ev.pointerId]) zoom.cuantos++;
    zoom.dedos[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    zoom.tipo = ev.pointerType;
    capturar(lupa, ev);
    if (zoom.cuantos === 2) {                                     // ya hay dos dedos: empieza el pellizco
      zoom.dos = true;
      zoom.d0 = distancia() || 1;
      zoom.e0 = zoom.escala;
    }
  });
  lupa.addEventListener('pointermove', function (ev) {
    if (!zoom.dedos[ev.pointerId]) return;
    zoom.dedos[ev.pointerId].x = ev.clientX;
    zoom.dedos[ev.pointerId].y = ev.clientY;
    if (zoom.cuantos !== 2 || !puedo('pellizcar')) return;
    var d = distancia();
    zoom.cerro = d < zoom.d0 * 0.9;
    ponerZoom(zoom.e0 * d / zoom.d0, false);
    zoom.tope = Math.max(zoom.tope, zoom.escala);
  });
  function finPellizco(ev) {
    if (!zoom.dedos[ev.pointerId]) return;
    delete zoom.dedos[ev.pointerId];
    zoom.cuantos--;
    if (zoom.cuantos > 0) return;                                 // todavía queda un dedo apoyado
    zoom.cuantos = 0;
    if (!puedo('pellizcar')) return;
    // Vale con haber llegado al tamaño, aunque al levantar los dedos se junten un poco.
    if (zoom.tope >= ZOOM_META) {
      if (zoom.escala < ZOOM_META) ponerZoom(ZOOM_META, true);
      ganarZoom('¡Eso es pellizcar!');
      return;
    }
    if (ev.type === 'pointercancel') return;
    if (!zoom.dos) {
      casi(zoom.tipo === 'mouse' ? 'Con ratón no se puede pellizcar. Usa el botón «Más grande».' : 'Hacen falta dos dedos. Ponlos en la foto y sepáralos.');
    } else if (zoom.cerro) {
      casi('Así se hace más pequeña. Ahora separa los dedos.');
    } else {
      casi('Separa los dedos un poco más.');
    }
  }
  lupa.addEventListener('pointerup', finPellizco);
  lupa.addEventListener('pointercancel', finPellizco);
  lupa.addEventListener('click', function (ev) { ev.stopPropagation(); });

  // En un portátil, pellizcar en el panel táctil llega como «rueda con Ctrl».
  lupa.addEventListener('wheel', function (ev) {
    if (!ev.ctrlKey) return;
    ev.preventDefault();                                          // que no se agrande la página entera
    if (!puedo('pellizcar')) return;
    ponerZoom(zoom.escala * Math.exp(-ev.deltaY * 0.01), false);
    window.clearTimeout(zoom.reloj);
    zoom.reloj = window.setTimeout(function () {
      if (puedo('pellizcar') && zoom.escala >= ZOOM_META) ganarZoom('¡Eso es pellizcar!');
    }, 350);
  }, { passive: false });

  // Los botones: valen con ratón, con teclado o con un solo dedo.
  botonMas.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (!puedo('pellizcar')) return;
    ponerZoom(zoom.escala + 0.5, true);
    if (zoom.escala >= ZOOM_META) ganarZoom('¡Ya se ve más grande!');
  });
  botonMenos.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (!puedo('pellizcar')) return;
    if (zoom.escala <= 1) { casi('Ese botón la hace más pequeña. Usa «Más grande».'); return; }
    ponerZoom(zoom.escala - 0.5, true);
  });


  /* LA ZONA ENTERA ---------------------------------------------------------- */

  // Se apunta cada toque o clic de ratón: así se distingue de un «click» de teclado.
  function apuntarPuntero() { ultimoPuntero = Date.now(); }
  ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (tipo) {
    gimnasio.addEventListener(tipo, apuntarPuntero, true);
  });
  gimnasio.addEventListener('pointerdown', function () {
    if (conTeclado) { conTeclado = false; pintarTeclas(); }
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Tab' || conTeclado) return;
    conTeclado = true;
    pintarTeclas();
  });

  // Mantener pulsado no debe abrir el menú del navegador, ni arrastrar un dibujo como si fuera un archivo.
  gimnasio.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  gimnasio.addEventListener('dragstart', function (ev) { ev.preventDefault(); });

  // Un toque en la zona, pero fuera de la pieza: también se responde con calma.
  gimnasio.addEventListener('click', function (ev) {
    if (bloqueado || !misiones.actual()) return;
    if (Date.now() - ultimoCambio < 500) return;                  // toque que venía del ejercicio anterior
    if (ev.target.closest && ev.target.closest('button')) return;
    misiones.casi();
  });

  function reiniciar() {
    window.clearTimeout(reloj);
    bloqueado = false;
    esperas = 0;
    quitarMarcas();
    estrella.classList.remove('l2-estrella--hecha');
    reiniciarPulso();
    reiniciarCarta();
    reiniciarPelota();
    reiniciarZoom();
    misiones.reiniciar();
    mostrar('tocar');
  }


  /* DIBUJOS ANIMADOS DE LOS PASOS -------------------------------------------- */

  // Los dibujos .l2-animado repiten su gesto 3 veces cuando entran en pantalla y se paran.
  var animados = document.querySelectorAll('.l2-animado');
  var CLASE_EN_MARCHA = 'l2-animado--en-marcha';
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
