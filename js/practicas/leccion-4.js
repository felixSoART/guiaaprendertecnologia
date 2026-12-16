/* ==========================================================================
   LECCIÓN 4 «Los ajustes» — práctica «Tus ajustes»
   Una app de Ajustes de mentira dentro de la maqueta .tablet, con tres vistas
   (Ajustes, Wi-Fi y Pantalla) y siete misiones seguidas.
   Usa lo común: TF.crearMisiones, TF.pintarEstado y TF.practicaTerminada.

   Para que nadie se atasque, solo se avanza por donde pide la misión: un toque
   en otro sitio no cambia nada y responde «Casi. Prueba otra vez» con una pista.
   Al terminar las siete misiones, la app queda libre para tocar lo que se quiera.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var zona = document.getElementById('l4-zona');
  var tablet = document.getElementById('l4-tablet');
  if (!TF || !zona || !tablet) return;

  var pantalla = document.getElementById('l4-pantalla');
  var estado = document.getElementById('l4-estado');
  var vistas = {
    ajustes: document.getElementById('l4-vista-ajustes'),
    wifi: document.getElementById('l4-vista-wifi'),
    pantalla: document.getElementById('l4-vista-pantalla')
  };
  var redes = document.getElementById('l4-redes');
  var clave = document.getElementById('l4-clave');
  var puntos = document.getElementById('l4-puntos');
  var filaCasa = tablet.querySelector('[data-red="casa"]');
  var notaCasa = document.getElementById('l4-nota-casa');
  var notaWifi = document.getElementById('l4-nota-wifi');
  var muestra = document.getElementById('l4-muestra');
  var notaAjustes = document.getElementById('l4-nota-ajustes');
  var notaRedes = document.getElementById('l4-nota-redes');

  var NIVELES = 5;                               // posiciones de cada barra: de 1 a 5
  var BRILLO_INICIAL = 3;
  var LETRA_INICIAL = 2;
  var TAMANOS = [1.1, 1.4, 1.8, 2.3, 2.8];       // tamaño del texto de muestra (en em) para cada posición
  var PUNTOS_CLAVE = 8;                          // puntitos de la contraseña
  var ESPERA_TOQUE = 700;                        // tras cambiar de vista, los toques de este rato no cuentan (doble toque)

  // Las misiones, en orden: una sola acción cada una. Textos cortos, de una línea en un móvil;
  // las felicitaciones, de dos líneas como mucho (así la caja de la misión cabe en su hueco).
  var MISIONES = [
    { id: 'wifi', texto: 'Entra en «Wi-Fi»', pista: 'Es el primero de la lista. Tócalo.', hecho: '¡Muy bien! Has entrado en Wi-Fi.' },
    { id: 'red', texto: 'Toca el wifi «Casa»', pista: 'Busca la palabra «Casa» en la lista.', hecho: '¡Muy bien! Te pide la contraseña.' },
    { id: 'conectar', texto: 'Toca «Conectar»', pista: 'Es el botón azul. Está debajo de los puntitos.', hecho: '¡Conectado! Mira arriba: ya hay wifi.' },
    { id: 'atras', texto: 'Vuelve atrás', pista: 'Toca el triángulo de abajo.', hecho: '¡Eso es! Has vuelto a Ajustes.' },
    { id: 'pantalla', texto: 'Entra en «Pantalla»', pista: 'Busca la palabra «Pantalla» y tócala.', hecho: '¡Muy bien! Has entrado en Pantalla.' },
    { id: 'brillo', texto: 'Sube el brillo al máximo', pista: 'Lleva la bolita del brillo a la derecha del todo. O toca + varias veces.', hecho: '¡Muy bien! Ahora la pantalla tiene más luz.' },
    { id: 'letra', texto: 'Pon la letra más grande', pista: 'Usa la barra de abajo. Toca su botón +.', hecho: '¡Muy bien! Ahora la letra es más grande.' }
  ];

  var vistaActual = 'ajustes';
  var quietoHasta = 0;                           // hasta ese momento no cuentan los toques
  var relojPuntos = null;

  var misiones = TF.crearMisiones(zona, MISIONES, {
    alCompletar: function (indice, mision) {
      // Ya en «Pantalla», el aro que señalaba el wifi de la barra de arriba sobra.
      if (mision.id === 'pantalla') estado.classList.remove('l4-estado--recien');
    },
    alTerminar: function () {
      TF.practicaTerminada(4, { alRepetir: reiniciar });
    }
  });


  /* Vistas ---------------------------------------------------------------- */

  function enfocar(elemento) {
    if (!elemento) return;
    try { elemento.focus({ preventScroll: true }); } catch (e) { /* nada */ }
  }

  function quitarCasi() {
    var marcados = tablet.querySelectorAll('.l4-casi');
    for (var i = 0; i < marcados.length; i++) marcados[i].classList.remove('l4-casi');
  }

  // Con las misiones terminadas, lo que no se abre contesta con una nota debajo de la lista.
  function ponerNota(nota, texto) {
    if (!nota) return;
    nota.textContent = texto;
    nota.hidden = false;
    TF.anunciar(texto);
  }

  function quitarNotas() {
    if (notaAjustes) notaAjustes.hidden = true;
    if (notaRedes) notaRedes.hidden = true;
  }

  // Enseña una vista y esconde las demás. El foco pasa a su título: quien usa el
  // teclado sigue desde ahí, y el lector de pantalla dice dónde está.
  function mostrar(nombre) {
    Object.keys(vistas).forEach(function (n) { vistas[n].hidden = n !== nombre; });
    vistaActual = nombre;
    quietoHasta = Date.now() + ESPERA_TOQUE;
    quitarCasi();
    quitarNotas();
    enfocar(vistas[nombre].querySelector('.l4-vista__titulo'));
  }


  /* Wi-Fi: la contraseña se escribe sola ----------------------------------- */

  function pararPuntos() {
    if (relojPuntos !== null) { window.clearInterval(relojPuntos); relojPuntos = null; }
  }

  function ponerPunto() {
    puntos.appendChild(TF.el('span', { class: 'l4-punto' }));
  }

  function abrirClave() {
    pararPuntos();
    TF.vaciar(puntos);
    redes.hidden = true;
    clave.hidden = false;
    quietoHasta = Date.now() + ESPERA_TOQUE;
    if (TF.sinMovimiento()) {
      while (puntos.children.length < PUNTOS_CLAVE) ponerPunto();
    } else {
      ponerPunto();
      relojPuntos = window.setInterval(function () {
        ponerPunto();
        if (puntos.children.length >= PUNTOS_CLAVE) pararPuntos();
      }, 170);
    }
    enfocar(document.getElementById('l4-clave-titulo'));
  }

  function pintarConexion(conectado) {
    filaCasa.classList.toggle('l4-red--conectada', conectado);
    notaCasa.hidden = !conectado;
    notaWifi.textContent = conectado ? 'Casa' : 'Sin conectar';
    TF.pintarEstado(estado, { wifi: conectado });
    estado.classList.toggle('l4-estado--recien', conectado);
  }

  function conectar() {
    pararPuntos();
    clave.hidden = true;
    redes.hidden = false;
    pintarConexion(true);
    quietoHasta = Date.now() + ESPERA_TOQUE;
    enfocar(vistas.wifi.querySelector('.l4-vista__titulo'));
  }


  /* Barras deslizantes (brillo y tamaño de letra) -------------------------- */

  // ¿Se puede mover ahora esa barra? Durante su misión, sí. Con la otra misión, no:
  // se queda quieta y se dice cuál es la buena. Al terminar todo, las dos son libres.
  function puedeMover(nombre) {
    if (misiones.terminado() || misiones.es(nombre)) return true;
    misiones.casi(nombre === 'letra'
      ? 'Esa barra es la de la letra. La del brillo es la de arriba.'
      : 'Esa barra es la del brillo. La de la letra es la de abajo.');
    return false;
  }

  // Se llama cuando el usuario SUELTA la barra, o tras cada toque en − / + o en una flecha.
  // origen: 'barra' (tocar o arrastrar), 'boton' o 'tecla'.
  function alSoltar(nombre, antes, ahora, origen) {
    if (misiones.terminado() || !misiones.es(nombre)) return;
    if (nombre === 'brillo') {
      if (ahora === NIVELES) misiones.completar();
      else if (ahora < antes) misiones.casi('Así hay menos luz. Lleva la bolita a la derecha del todo.');
      else if (ahora === antes) misiones.casi();
      else if (origen === 'barra') misiones.casi('Falta un poco. Lleva la bolita hasta el final.');
      // con − / + o con las flechas se sube poco a poco: no hace falta decir nada
    } else {
      if (ahora > LETRA_INICIAL) misiones.completar();
      else if (ahora < antes) misiones.casi('Así la letra es más pequeña. Lleva la bolita a la derecha.');
      else if (ahora === antes) misiones.casi();
    }
  }

  function crearBarra(nombre, inicial, alCambiar) {
    var caja = tablet.querySelector('[data-ajuste="' + nombre + '"]');
    var pista = caja.querySelector('.l4-barra__pista');
    var carril = caja.querySelector('.l4-barra__carril');
    var relleno = caja.querySelector('.l4-barra__relleno');
    var bolita = caja.querySelector('.l4-barra__bolita');
    var rotulo = caja.querySelector('.l4-ajuste__valor');
    var botones = caja.querySelectorAll('.l4-barra__boton');
    var valor = inicial;
    var arrastrando = false;
    var valorAlEmpezar = inicial;
    var i;

    // Un puntito por cada posición, para que se vea que la bolita va «a saltos».
    for (i = 0; i < NIVELES; i++) {
      var marca = TF.el('span', { class: 'l4-barra__marca' });
      marca.style.left = (i / (NIVELES - 1) * 100) + '%';
      carril.insertBefore(marca, bolita);
    }

    function pintar() {
      var tanto = (valor - 1) / (NIVELES - 1) * 100;
      bolita.style.left = tanto + '%';
      relleno.style.width = tanto + '%';
      rotulo.textContent = valor + ' de ' + NIVELES;
      pista.setAttribute('aria-valuenow', String(valor));
      pista.setAttribute('aria-valuetext', valor + ' de ' + NIVELES);
      alCambiar(valor);
    }

    function poner(v) {
      v = Math.max(1, Math.min(NIVELES, v));
      if (v === valor) return;
      valor = v;
      pintar();
    }

    // La posición (de 1 a 5) más cercana al punto tocado.
    function desdeX(x) {
      var r = carril.getBoundingClientRect();
      if (!r.width) return valor;
      var parte = Math.max(0, Math.min(1, (x - r.left) / r.width));
      return Math.round(parte * (NIVELES - 1)) + 1;
    }

    function soltar() {
      if (!arrastrando) return;
      arrastrando = false;
      alSoltar(nombre, valorAlEmpezar, valor, 'barra');
    }

    if (window.PointerEvent) {
      pista.addEventListener('pointerdown', function (ev) {
        if (ev.button) return;                               // solo el botón principal del ratón
        if (Date.now() < quietoHasta || !puedeMover(nombre)) return;
        arrastrando = true;
        valorAlEmpezar = valor;
        try { pista.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ }
        poner(desdeX(ev.clientX));
      });
      pista.addEventListener('pointermove', function (ev) {
        if (arrastrando) poner(desdeX(ev.clientX));
      });
      pista.addEventListener('pointerup', soltar);
      pista.addEventListener('pointercancel', soltar);
      document.addEventListener('pointerup', soltar);        // por si el dedo se suelta fuera de la barra
      document.addEventListener('pointercancel', soltar);
    } else {
      // Navegadores viejos: vale tocar en cualquier punto de la barra.
      pista.addEventListener('click', function (ev) {
        if (Date.now() < quietoHasta || !puedeMover(nombre)) return;
        var antes = valor;
        poner(desdeX(ev.clientX));
        alSoltar(nombre, antes, valor, 'barra');
      });
    }

    // Teclado: flechas (y Inicio / Fin)
    pista.addEventListener('keydown', function (ev) {
      var tecla = ev.key;
      var paso = 0;
      if (tecla === 'ArrowRight' || tecla === 'ArrowUp' || tecla === 'Right' || tecla === 'Up') paso = 1;
      else if (tecla === 'ArrowLeft' || tecla === 'ArrowDown' || tecla === 'Left' || tecla === 'Down') paso = -1;
      else if (tecla === 'Home') paso = -NIVELES;
      else if (tecla === 'End') paso = NIVELES;
      if (!paso) return;
      ev.preventDefault();                                   // que la página no se mueva con las flechas
      if (!puedeMover(nombre)) return;
      var antes = valor;
      poner(valor + paso);
      alSoltar(nombre, antes, valor, 'tecla');
    });

    // Botones − y +
    for (i = 0; i < botones.length; i++) {
      (function (boton) {
        var paso = Number(boton.getAttribute('data-paso')) || 0;
        boton.addEventListener('click', function () {
          if (Date.now() < quietoHasta || !puedeMover(nombre)) return;
          var antes = valor;
          poner(valor + paso);
          alSoltar(nombre, antes, valor, 'boton');
        });
      })(botones[i]);
    }

    pintar();
    return {
      valor: function () { return valor; },
      poner: function (v) { arrastrando = false; poner(v); }
    };
  }

  var barraBrillo = crearBarra('brillo', BRILLO_INICIAL, function (v) {
    pantalla.setAttribute('data-brillo', String(v));        // el CSS aclara u oscurece la pantalla
  });
  var barraLetra = crearBarra('letra', LETRA_INICIAL, function (v) {
    muestra.style.fontSize = TAMANOS[v - 1] + 'em';
  });


  /* Toques en la app -------------------------------------------------------- */

  function tocarApartado(fila, libre) {
    var destino = fila.getAttribute('data-ir');
    if (libre) {
      if (vistas[destino]) mostrar(destino);
      else ponerNota(notaAjustes, 'Aquí «' + fila.querySelector('.l4-fila__nombre').textContent + '» no se abre.');
      return;
    }
    if ((destino === 'wifi' && misiones.es('wifi')) || (destino === 'pantalla' && misiones.es('pantalla'))) {
      mostrar(destino);
      misiones.completar();
    } else if (misiones.casi()) {
      fila.classList.add('l4-casi');
    }
  }

  function tocarRed(fila, libre) {
    if (libre) { ponerNota(notaRedes, 'Ya estás conectado a «Casa».'); return; }
    if (misiones.es('red') && fila.getAttribute('data-red') === 'casa') {
      abrirClave();
      misiones.completar();
    } else if (misiones.casi()) {
      fila.classList.add('l4-casi');
    }
  }

  function tocarNav(boton, libre) {
    var cual = boton.getAttribute('data-nav');
    if (libre) { if (cual === 'atras' && vistaActual !== 'ajustes') mostrar('ajustes'); return; }
    if (misiones.es('atras')) {
      if (cual === 'atras') {
        mostrar('ajustes');
        misiones.completar();
      } else if (misiones.casi('Ese es otro botón. Para volver atrás, toca el triángulo.')) {
        boton.classList.add('l4-casi');
      }
      return;
    }
    if (misiones.casi()) boton.classList.add('l4-casi');
  }

  tablet.addEventListener('click', function (ev) {
    var apartado = ev.target.closest('[data-ir]');
    var red = ev.target.closest('[data-red]');
    var nav = ev.target.closest('[data-nav]');
    var botonConectar = ev.target.closest('#l4-conectar');
    if (!apartado && !red && !nav && !botonConectar) return;
    if (Date.now() < quietoHasta) return;                    // segundo toque de un doble toque
    var libre = misiones.terminado();
    quitarCasi();
    quitarNotas();
    if (apartado) tocarApartado(apartado, libre);
    else if (red) tocarRed(red, libre);
    else if (nav) tocarNav(nav, libre);
    else if (misiones.es('conectar')) { conectar(); misiones.completar(); }
  });


  /* Volver a empezar -------------------------------------------------------- */

  function reiniciar() {
    pararPuntos();
    TF.vaciar(puntos);
    clave.hidden = true;
    redes.hidden = false;
    pintarConexion(false);
    barraBrillo.poner(BRILLO_INICIAL);
    barraLetra.poner(LETRA_INICIAL);
    mostrar('ajustes');
    quietoHasta = 0;
    misiones.reiniciar();
  }


  /* Dibujos animados de los pasos (.l4-animado) ----------------------------- */

  // Se mueven 3 veces cuando entran en pantalla y se paran: nada se mueve sin parar mientras se lee.
  var animados = document.querySelectorAll('.l4-animado');
  var EN_MARCHA = 'l4-animado--en-marcha';
  var k;
  if (animados.length && !TF.sinMovimiento()) {
    if ('IntersectionObserver' in window) {
      var ojo = new window.IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { e.target.classList.toggle(EN_MARCHA, e.isIntersecting); });
      }, { threshold: 0.6 });
      for (k = 0; k < animados.length; k++) ojo.observe(animados[k]);
    } else {
      for (k = 0; k < animados.length; k++) animados[k].classList.add(EN_MARCHA);
    }
  }
})();
