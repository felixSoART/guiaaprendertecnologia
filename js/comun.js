/* ==========================================================================
   TABLET FÁCIL — Código común. Todo cuelga de un único objeto: window.TF
   --------------------------------------------------------------------------
   Índice
    1. Raíz del sitio y registro de lecciones
    2. Utilidades (crear elementos, iconos, anunciar, barajar…)
    3. Almacén (localStorage protegido) y progreso
    4. Tamaño de letra
    5. Cabecera, pie y navegación entre lecciones
    6. Voz: botón «Escuchar»
    7. Tabi y sus mensajes
    8. Maqueta de tablet
    9. Misiones
   10. Test
   11. Fin de práctica y celebración
   12. Portada (index.html)
   13. Arranque
   Se carga con <script src="…/js/comun.js" defer></script> ANTES del script
   de la lección. Sin módulos ni fetch: funciona abriendo el archivo (file://).
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF = window.TF || {};


  /* 1. RAÍZ DEL SITIO Y REGISTRO DE LECCIONES ============================= */

  // Ruta relativa hasta la carpeta raíz ('' en la portada, '../' en las lecciones).
  // Se deduce de cómo se ha cargado este mismo archivo.
  var raiz = '';
  (function () {
    var guion = document.currentScript || document.querySelector('script[src*="js/comun.js"]');
    var src = guion ? (guion.getAttribute('src') || '') : '';
    var corte = src.indexOf('js/comun.js');
    if (corte > 0) raiz = src.slice(0, corte);
  })();
  TF.raiz = raiz;

  // Convierte una ruta desde la raíz ('assets/img/x.png') en una que vale en esta página.
  TF.url = function (ruta) { return raiz + ruta; };

  // Fuente única de verdad: navegación, portada y progreso salen de aquí.
  TF.LECCIONES = [
    { n: 1, archivo: 'lecciones/1-conoce-tu-tablet.html', titulo: 'Conoce tu tablet', resumen: 'Sus partes, encenderla y cargarla.', icono: '📱', color: '#1E4FD8', colorSuave: '#E8EEFF' },
    { n: 2, archivo: 'lecciones/2-los-gestos.html', titulo: 'Los gestos', resumen: 'Tocar, deslizar, arrastrar y pellizcar.', icono: '👆', color: '#7B3FC4', colorSuave: '#F1E9FB' },
    { n: 3, archivo: 'lecciones/3-pantalla-de-inicio.html', titulo: 'La pantalla de inicio', resumen: 'Abrir y cerrar apps y volver al inicio.', icono: '🏠', color: '#0A726E', colorSuave: '#DDF3F1' },
    { n: 4, archivo: 'lecciones/4-ajustes.html', titulo: 'Los ajustes', resumen: 'Wifi, brillo, volumen y tamaño de letra.', icono: '⚙️', color: '#A85006', colorSuave: '#FCEBD7' },
    { n: 5, archivo: 'lecciones/5-teclado.html', titulo: 'El teclado', resumen: 'Escribir, borrar, poner tildes y dictar.', icono: '⌨️', color: '#C02667', colorSuave: '#FBE4EE' },
    { n: 6, archivo: 'lecciones/6-internet.html', titulo: 'Internet con Chrome', resumen: 'Buscar cosas y moverte por las páginas.', icono: '🌐', color: '#1E7B45', colorSuave: '#E1F4E8' },
    { n: 7, archivo: 'lecciones/7-apps.html', titulo: 'Apps importantes', resumen: 'Cámara, fotos, WhatsApp, YouTube y más.', icono: '🧩', color: '#BF3327', colorSuave: '#FCE5E2' },
    { n: 8, archivo: 'lecciones/8-seguridad.html', titulo: 'Seguridad', resumen: 'PIN, contraseñas y cómo evitar engaños.', icono: '🔒', color: '#1B5E7B', colorSuave: '#DFEEF5' }
  ];
  TF.PAGINAS = { portada: 'index.html', lecciones: 'index.html#lecciones', reto: 'reto-final.html', diccionario: 'diccionario.html' };

  // Devuelve los datos de la lección n (o null si no existe).
  TF.leccion = function (n) {
    n = Number(n);
    for (var i = 0; i < TF.LECCIONES.length; i++) if (TF.LECCIONES[i].n === n) return TF.LECCIONES[i];
    return null;
  };

  // Número de la lección de esta página (de <body data-leccion="N">) o null.
  TF.leccionActual = function () {
    var n = document.body ? Number(document.body.getAttribute('data-leccion')) : 0;
    return TF.leccion(n) ? n : null;
  };


  /* 2. UTILIDADES ========================================================= */

  // Crea un elemento: TF.el('p', { class: 'x', texto: 'Hola' }, [hijos])
  // Claves especiales: class, texto (seguro), html, on: { click: fn }. El resto son atributos.
  function el(etiqueta, props, hijos) {
    var nodo = document.createElement(etiqueta);
    if (props) {
      Object.keys(props).forEach(function (clave) {
        var v = props[clave];
        if (v === null || v === undefined || v === false) return;
        if (clave === 'class') nodo.className = v;
        else if (clave === 'texto') nodo.textContent = v;
        else if (clave === 'html') nodo.innerHTML = v;
        else if (clave === 'on') Object.keys(v).forEach(function (ev) { nodo.addEventListener(ev, v[ev]); });
        else nodo.setAttribute(clave, v === true ? '' : v);
      });
    }
    if (hijos !== null && hijos !== undefined) {
      [].concat(hijos).forEach(function (h) {
        if (h === null || h === undefined || h === false) return;
        nodo.appendChild(typeof h === 'string' ? document.createTextNode(h) : h);
      });
    }
    return nodo;
  }
  TF.el = el;

  function vaciar(nodo) { while (nodo.firstChild) nodo.removeChild(nodo.firstChild); }
  TF.vaciar = vaciar;

  // Acepta un elemento o un selector CSS y devuelve el elemento.
  function resolver(x) { return typeof x === 'string' ? document.querySelector(x) : (x || null); }

  // Iconos de línea propios (SVG). TF.icono('check') devuelve el HTML del icono.
  var TRAZOS = {
    casa: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    libro: '<path d="M4 5.5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13"/>',
    altavoz: '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    parar: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>',
    'flecha-der': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    'flecha-izq': '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    rejilla: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    repetir: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5V9H15"/>',
    bombilla: '<path d="M9.5 18h5"/><path d="M10.5 21h3"/><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.7.6 1.2h6c0-.5.2-.9.6-1.2A6 6 0 0 0 12 3.5z"/>'
  };
  TF.icono = function (nombre) {
    return '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (TRAZOS[nombre] || '') + '</svg>';
  };
  var icono = TF.icono;

  // ¿El usuario ha pedido menos movimiento en su aparato?
  TF.sinMovimiento = function () {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  };

  // Devuelve una copia desordenada de una lista.
  TF.barajar = function (lista) {
    var copia = lista.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copia[i]; copia[i] = copia[j]; copia[j] = t;
    }
    return copia;
  };

  // Dice un texto a los lectores de pantalla sin mostrarlo.
  var zonaAnuncios = null;
  TF.anunciar = function (texto) {
    if (!zonaAnuncios) {
      zonaAnuncios = el('div', { class: 'oculto-visual', 'aria-live': 'polite', role: 'status' });
      document.body.appendChild(zonaAnuncios);
    }
    zonaAnuncios.textContent = '';
    window.setTimeout(function () { zonaAnuncios.textContent = texto; }, 60);
  };

  // Lleva la vista hasta un elemento, con suavidad si se puede.
  TF.irA = function (elemento, bloque) {
    if (!elemento || !elemento.scrollIntoView) return;
    try { elemento.scrollIntoView({ behavior: TF.sinMovimiento() ? 'auto' : 'smooth', block: bloque || 'center' }); }
    catch (e) { elemento.scrollIntoView(); }
  };

  // Mueve la página «dy» píxeles hacia abajo AL INSTANTE, aunque tenga desplazamiento suave.
  function moverVista(dy) {
    var html = document.documentElement;
    var previo = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    try { window.scrollBy(0, dy); } catch (e) { /* nada */ }
    html.style.scrollBehavior = previo;
  }


  /* 3. ALMACÉN Y PROGRESO ================================================= */

  // localStorage puede fallar (file://, modo privado…). Por eso todo va con try/catch
  // y hay una copia de reserva en window.name, que dura mientras no se cierre la pestaña.
  var PREFIJO = 'tabletFacil.';
  var MARCA = 'TF1:';
  var espejo = {};
  try {
    if (typeof window.name === 'string' && window.name.indexOf(MARCA) === 0) {
      espejo = JSON.parse(window.name.slice(MARCA.length)) || {};
    }
  } catch (e) { espejo = {}; }

  function guardarEspejo() {
    try {
      if (window.name === '' || String(window.name).indexOf(MARCA) === 0) window.name = MARCA + JSON.stringify(espejo);
    } catch (e) { /* sin copia de reserva: no pasa nada */ }
  }

  function leerSobre(clave) {            // devuelve { v: valor, t: fecha } o null
    var local = null;
    try {
      var crudo = window.localStorage.getItem(PREFIJO + clave);
      if (crudo) local = JSON.parse(crudo);
    } catch (e) { local = null; }
    if (!local || typeof local !== 'object' || typeof local.t !== 'number') local = null;
    var copia = espejo[clave];
    if (!copia || typeof copia !== 'object' || typeof copia.t !== 'number') copia = null;
    if (local && copia) return copia.t > local.t ? copia : local;
    return local || copia;
  }

  // TF.leer('clave', valorPorDefecto) y TF.guardar('clave', valor): nunca lanzan errores.
  // Guardar null equivale a borrar: TF.leer devuelve entonces el valor por defecto.
  // Todo lo guardado, menos 'letra', se borra con «Borrar mi progreso» (TF.progreso.reiniciar).
  TF.leer = function (clave, porDefecto) {
    var sobre = leerSobre(clave);
    return (sobre && sobre.v !== null && sobre.v !== undefined) ? sobre.v : porDefecto;
  };
  TF.guardar = function (clave, valor) {
    var sobre = { v: valor, t: Date.now() };
    espejo[clave] = sobre;
    guardarEspejo();
    try { window.localStorage.setItem(PREFIJO + clave, JSON.stringify(sobre)); return true; }
    catch (e) { return false; }
  };

  TF.progreso = {
    total: TF.LECCIONES.length,

    // Números de las lecciones hechas, ordenados: [1, 2, 5]
    lista: function () {
      var guardadas = TF.leer('progreso', []);
      var limpias = [];
      if (Array.isArray(guardadas)) {
        guardadas.forEach(function (n) {
          n = Number(n);
          if (TF.leccion(n) && limpias.indexOf(n) < 0) limpias.push(n);
        });
      }
      return limpias.sort(function (a, b) { return a - b; });
    },

    // n = número de lección (1 a 8) o la palabra 'reto' para el reto final.
    estaCompletada: function (n) {
      if (n === 'reto') return TF.leer('reto', false) === true;
      return this.lista().indexOf(Number(n)) >= 0;
    },

    completar: function (n) {
      if (n === 'reto') { TF.guardar('reto', true); return; }
      n = Number(n);
      if (!TF.leccion(n)) return;
      var hechas = this.lista();
      if (hechas.indexOf(n) < 0) { hechas.push(n); TF.guardar('progreso', hechas); }
    },

    // La primera lección que falta por hacer (o null si están todas).
    siguiente: function () {
      var hechas = this.lista();
      for (var i = 0; i < TF.LECCIONES.length; i++) {
        if (hechas.indexOf(TF.LECCIONES[i].n) < 0) return TF.LECCIONES[i].n;
      }
      return null;
    },

    // «Borrar mi progreso»: vacía el progreso, el reto y TODO lo que las páginas hayan guardado
    // con TF.guardar (el nombre y el resultado del diploma…). Solo se conserva el tamaño de letra,
    // que es un ajuste y no un progreso. Cada dato se sustituye por un «vacío» con fecha de ahora
    // (no se quita sin más): así tampoco puede volver desde la copia de reserva de otra pestaña.
    reiniciar: function () {
      var claves = Object.keys(espejo);
      try {
        for (var i = 0; i < window.localStorage.length; i++) {
          var nombre = window.localStorage.key(i);
          if (nombre && nombre.indexOf(PREFIJO) === 0) claves.push(nombre.slice(PREFIJO.length));
        }
      } catch (e) { /* sin localStorage: basta con la copia de reserva */ }
      claves.forEach(function (clave) {
        if (clave !== 'letra' && clave !== 'progreso' && clave !== 'reto') TF.guardar(clave, null);
      });
      TF.guardar('progreso', []);
      TF.guardar('reto', false);
    }
  };


  /* 4. TAMAÑO DE LETRA ==================================================== */

  var NIVELES_LETRA = [
    { id: 'normal', nombre: 'Letra normal' },
    { id: 'grande', nombre: 'Letra grande' },
    { id: 'muy-grande', nombre: 'Letra muy grande' }
  ];

  function nivelValido(id) {
    for (var i = 0; i < NIVELES_LETRA.length; i++) if (NIVELES_LETRA[i].id === id) return true;
    return false;
  }

  function aplicarLetra(id) {
    var html = document.documentElement;
    if (id === 'normal') html.removeAttribute('data-letra'); else html.setAttribute('data-letra', id);
    var botones = document.querySelectorAll('.letra__boton');
    for (var i = 0; i < botones.length; i++) {
      botones[i].setAttribute('aria-pressed', botones[i].getAttribute('data-nivel') === id ? 'true' : 'false');
    }
  }

  TF.letra = {
    actual: function () {
      var id = TF.leer('letra', 'normal');
      return nivelValido(id) ? id : 'normal';
    },
    poner: function (id) {
      if (!nivelValido(id)) return;
      TF.guardar('letra', id);
      aplicarLetra(id);
    }
  };

  // Se aplica cuanto antes, para que la página no «salte» de tamaño.
  aplicarLetra(TF.letra.actual());


  /* 5. CABECERA, PIE Y NAVEGACIÓN ENTRE LECCIONES ========================= */

  var LOGO_SVG = '<svg class="logo__icono" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<rect x="12" y="4" width="40" height="56" rx="9" fill="#1E4FD8"/>' +
    '<rect x="17" y="11" width="30" height="39" rx="4" fill="#FFF8EE"/>' +
    '<circle cx="26" cy="26" r="3" fill="#1B2340"/><circle cx="38" cy="26" r="3" fill="#1B2340"/>' +
    '<path d="M25.5 34c2.5 4 10.5 4 13 0" fill="none" stroke="#1B2340" stroke-width="2.8" stroke-linecap="round"/>' +
    '<circle cx="32" cy="55" r="2.2" fill="#FFB703"/></svg>';

  function paginaActual() {
    return document.body.getAttribute('data-pagina') || (TF.leccionActual() ? 'leccion' : '');
  }

  function montarCabecera() {
    if (document.querySelector('.cabecera')) return;
    var pagina = paginaActual();
    var principal = document.querySelector('main');
    if (principal && !principal.id) principal.id = 'contenido';

    var saltar = el('a', { class: 'saltar', href: '#' + (principal ? principal.id : 'contenido'), texto: 'Saltar al contenido' });

    var botonesLetra = NIVELES_LETRA.map(function (nivel, i) {
      return el('button', {
        type: 'button',
        class: 'letra__boton letra__boton--' + (i + 1),
        'data-nivel': nivel.id,
        'aria-label': nivel.nombre,
        'aria-pressed': 'false',
        texto: 'A',
        on: { click: function () { TF.letra.poner(nivel.id); TF.anunciar(nivel.nombre + ' puesta.'); } }
      });
    });

    var cabecera = el('header', { class: 'cabecera' }, [
      el('div', { class: 'contenedor cabecera__dentro' }, [
        el('a', { class: 'logo', href: TF.url(TF.PAGINAS.portada), 'aria-label': 'Tablet fácil. Ir al inicio', html: LOGO_SVG + '<span class="logo__texto">Tablet <span>fácil</span></span>' }),
        el('nav', { class: 'cabecera__nav', 'aria-label': 'Menú principal' }, [
          el('a', { class: 'cabecera__enlace', href: TF.url(TF.PAGINAS.portada), 'aria-current': pagina === 'portada' ? 'page' : null, html: icono('casa') + '<span>Inicio</span>' }),
          el('a', { class: 'cabecera__enlace', href: TF.url(TF.PAGINAS.diccionario), 'aria-current': pagina === 'diccionario' ? 'page' : null, html: icono('libro') + '<span>Diccionario</span>' })
        ]),
        el('div', { class: 'letra', role: 'group', 'aria-label': 'Tamaño de letra' }, [
          el('span', { class: 'letra__etiqueta', 'aria-hidden': 'true', texto: 'Letra' })
        ].concat(botonesLetra))
      ])
    ]);

    document.body.insertBefore(cabecera, document.body.firstChild);
    document.body.insertBefore(saltar, cabecera);
    aplicarLetra(TF.letra.actual());
  }

  function montarPie() {
    if (document.querySelector('.pie')) return;
    var pie = el('footer', { class: 'pie' }, [
      el('div', { class: 'contenedor' }, [
        el('p', { class: 'pie__marca', html: '<strong>Tablet fácil</strong> · Aprende a usar tu tablet, paso a paso.' }),
        el('p', { class: 'pie__aviso', texto: 'Cada tablet es un poco distinta. En la tuya, algunas cosas pueden verse un poco diferentes.' }),
        el('ul', { class: 'pie__enlaces' }, [
          el('li', null, el('a', { href: TF.url(TF.PAGINAS.portada), texto: 'Inicio' })),
          el('li', null, el('a', { href: TF.url(TF.PAGINAS.diccionario), texto: 'Diccionario' })),
          el('li', null, el('a', { href: TF.url(TF.PAGINAS.reto), texto: 'Reto final' }))
        ])
      ])
    ]);
    document.body.appendChild(pie);
  }

  // Un enlace de la navegación: icono + dos líneas («Lección siguiente» / «2. Los gestos»).
  function enlaceNav(clase, href, sentido, nombre, iconoIzq, iconoDer) {
    var textos = el('span', { class: 'nav-leccion__textos' }, [
      el('span', { class: 'nav-leccion__sentido', texto: sentido }),
      nombre ? el('span', { class: 'nav-leccion__nombre', texto: nombre }) : null
    ]);
    var enlace = el('a', { class: 'nav-leccion__enlace ' + clase, href: href, html: iconoIzq ? icono(iconoIzq) : '' });
    enlace.appendChild(textos);
    if (iconoDer) enlace.insertAdjacentHTML('beforeend', icono(iconoDer));
    return enlace;
  }

  // Al final de cada lección: anterior, todas y siguiente (tras la 8, el reto final).
  function montarNavLeccion() {
    var n = TF.leccionActual();
    var principal = document.querySelector('main');
    if (!n || !principal || principal.querySelector('.nav-leccion')) return;

    var anterior = TF.leccion(n - 1);
    var nav = el('nav', { class: 'nav-leccion' + (anterior ? '' : ' nav-leccion--sin-anterior'), 'aria-label': 'Ir a otra lección' });
    var siguiente = TF.leccion(n + 1);
    if (anterior) {
      nav.appendChild(enlaceNav('nav-leccion__anterior', TF.url(anterior.archivo), 'Lección anterior', anterior.n + '. ' + anterior.titulo, 'flecha-izq', null));
    }
    nav.appendChild(enlaceNav('nav-leccion__todas', TF.url(TF.PAGINAS.lecciones), 'Todas las lecciones', '', 'rejilla', null));
    if (siguiente) {
      nav.appendChild(enlaceNav('nav-leccion__siguiente', TF.url(siguiente.archivo), 'Lección siguiente', siguiente.n + '. ' + siguiente.titulo, null, 'flecha-der'));
    } else {
      nav.appendChild(enlaceNav('nav-leccion__siguiente', TF.url(TF.PAGINAS.reto), 'Has llegado al final', 'Reto final', null, 'flecha-der'));
    }
    principal.appendChild(nav);
  }


  /* 6. VOZ: BOTÓN «ESCUCHAR» ============================================== */

  var hayVoz = false;
  try { hayVoz = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window) && !!window.speechSynthesis; } catch (e) { hayVoz = false; }

  var vozEs = null;        // la voz en español, si el aparato tiene una
  var turnoVoz = 0;        // cambia cada vez que se empieza o se para de hablar
  var fraseViva = null;    // se guarda para que el navegador no la borre a medias
  var botonHablando = null;

  function elegirVoz() {
    try {
      var voces = window.speechSynthesis.getVoices() || [];
      var es = voces.filter(function (v) { return /^es([-_]|$)/i.test(v.lang || ''); });
      var deEspana = es.filter(function (v) { return /^es[-_]ES/i.test(v.lang); });
      vozEs = deEspana[0] || es[0] || null;
    } catch (e) { vozEs = null; }
  }
  if (hayVoz) {
    elegirVoz();
    try { window.speechSynthesis.addEventListener('voiceschanged', elegirVoz); } catch (e) { /* navegadores viejos */ }
  }

  // Parte el texto en frases: las voces de algunos navegadores se cortan con textos largos.
  function trocear(texto) {
    var trozos = String(texto).replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*\s*/g) || [];
    return trozos.map(function (t) { return t.trim(); }).filter(function (t) { return /[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(t); });
  }

  TF.voz = {
    disponible: function () { return hayVoz; },

    // Lee un texto en voz alta. Si ya se estaba leyendo algo, lo corta.
    // Al acabar llama a alTerminar(sinVoz). «sinVoz» es true si el aparato no ha llegado
    // a decir nada (no tiene voz instalada o ha fallado antes de empezar).
    leer: function (texto, alTerminar) {
      if (!hayVoz) { if (alTerminar) alTerminar(true); return; }
      TF.voz.parar();
      var turno = ++turnoVoz;
      var frases = trocear(texto);
      var i = 0;
      var haSonado = false;
      function acabar(sinVoz) { if (turno === turnoVoz) { turnoVoz++; fraseViva = null; if (alTerminar) alTerminar(sinVoz === true); } }
      function siguiente() {
        if (turno !== turnoVoz) return;
        if (i >= frases.length) { acabar(false); return; }
        try {
          var frase = new window.SpeechSynthesisUtterance(frases[i++]);
          frase.lang = vozEs ? vozEs.lang : 'es-ES';
          if (vozEs) frase.voice = vozEs;
          frase.rate = 0.9;
          frase.onstart = function () { haSonado = true; };
          frase.onend = function () { haSonado = true; siguiente(); };
          frase.onerror = function () { acabar(!haSonado); };
          fraseViva = frase;
          window.speechSynthesis.speak(frase);
        } catch (e) { acabar(!haSonado); }
      }
      window.setTimeout(siguiente, 80);   // pequeña espera tras cancelar lo anterior
      // Si a los 4 segundos el aparato no ha empezado a hablar (no tiene voz instalada), se deja.
      window.setTimeout(function () {
        var callado = true;
        try { callado = !window.speechSynthesis.speaking && !window.speechSynthesis.pending; } catch (e) { callado = true; }
        if (turno === turnoVoz && i <= 1 && callado) acabar(!haSonado);
      }, 4000);
    },

    parar: function () {
      turnoVoz++;
      fraseViva = null;
      if (hayVoz) { try { window.speechSynthesis.cancel(); } catch (e) { /* nada */ } }
      if (botonHablando) { marcarBotonVoz(botonHablando, false); botonHablando = null; }
    }
  };

  // Saca de un trozo de página el texto que se debe leer en voz alta.
  // No lee lo que tenga aria-hidden="true" o data-no-leer, ni botones ni dibujos.
  TF.textoParaLeer = function (elemento) {
    if (!elemento) return '';
    var copia = elemento.cloneNode(true);
    var fuera = copia.querySelectorAll('[aria-hidden="true"], [data-no-leer], svg, button, script, style');
    for (var i = 0; i < fuera.length; i++) if (fuera[i].parentNode) fuera[i].parentNode.removeChild(fuera[i]);
    var listas = copia.querySelectorAll('ol');
    for (var k = 0; k < listas.length; k++) {
      var num = 0;
      for (var c = 0; c < listas[k].children.length; c++) {
        if (listas[k].children[c].tagName === 'LI') {
          num++;
          listas[k].children[c].insertBefore(document.createTextNode(num + ': '), listas[k].children[c].firstChild);
        }
      }
    }
    var bloques = copia.querySelectorAll('p, li, h1, h2, h3, h4, dt, dd, figcaption');
    for (var j = 0; j < bloques.length; j++) {
      var t = bloques[j].textContent.replace(/\s+$/, '');
      bloques[j].appendChild(document.createTextNode(/[.!?:;…]$/.test(t) ? ' ' : '. '));
    }
    var texto = copia.textContent.replace(/\s+/g, ' ').replace(/([.!?:;…])\s*\./g, '$1').trim();
    // El propio elemento también es un bloque: si no acaba en punto, se le pone.
    // Así la voz hace una pausa entre el título de un paso y su primera frase.
    if (texto && !/[.!?:;…]$/.test(texto)) texto += '.';
    return texto;
  };

  function marcarBotonVoz(boton, hablando) {
    boton.setAttribute('aria-pressed', hablando ? 'true' : 'false');
    boton.innerHTML = hablando ? icono('parar') + '<span>Parar</span>' : icono('altavoz') + '<span>Escuchar</span>';
  }

  var TEXTO_SIN_VOZ = 'Este aparato no puede leer en voz alta. Puedes leerlo tú, sin prisa.';

  // Crea un botón «Escuchar». «queLeer» es un texto o una función que devuelve el texto.
  // Devuelve null si el navegador no tiene voz (así el botón no aparece).
  // Si el botón existe pero el aparato no llega a hablar (le falta la voz instalada),
  // lo explica con una nota justo detrás del botón (.nota-voz), en vez de callarse.
  TF.botonEscuchar = function (queLeer) {
    if (!hayVoz) return null;
    var boton = el('button', { type: 'button', class: 'boton boton--suave boton-escuchar' });
    var nota = null;
    marcarBotonVoz(boton, false);
    boton.addEventListener('click', function () {
      if (botonHablando === boton) { TF.voz.parar(); return; }       // segundo toque: parar
      if (nota) nota.textContent = '';
      var texto = typeof queLeer === 'function' ? queLeer() : queLeer;
      TF.voz.leer(texto, function (sinVoz) {                          // leer() corta lo que sonara antes
        if (botonHablando === boton) { botonHablando = null; marcarBotonVoz(boton, false); }
        if (!sinVoz || !boton.parentNode) return;
        if (!nota) nota = el('p', { class: 'nota-voz', role: 'status' });
        if (nota.parentNode !== boton.parentNode || nota.previousSibling !== boton) boton.parentNode.insertBefore(nota, boton.nextSibling);
        window.setTimeout(function () { nota.textContent = TEXTO_SIN_VOZ; }, 60);   // tras insertarla, para que se anuncie
      });
      botonHablando = boton;
      marcarBotonVoz(boton, true);
    });
    return boton;
  };

  // Prepara cada paso (.paso) de la página: le pone el botón «Escuchar»
  // (dentro de una cajita .paso__escuchar) y, si no tiene dibujo, lo marca para que
  // el texto ocupe todo el ancho. Lo que lleve data-tf-solo-voz se esconde si no hay voz.
  function montarEscuchar() {
    var soloVoz = document.querySelectorAll('[data-tf-solo-voz]');
    for (var v = 0; v < soloVoz.length; v++) soloVoz[v].hidden = !hayVoz;
    var pasos = document.querySelectorAll('.paso');
    for (var i = 0; i < pasos.length; i++) {
      (function (paso, numero) {
        var titulo = paso.querySelector('.paso__titulo');
        if (!paso.querySelector('.paso__dibujo')) paso.classList.add('paso--sin-dibujo');
        if (!hayVoz || !titulo || paso.querySelector('.paso__escuchar')) return;
        var boton = TF.botonEscuchar(function () {
          var cuerpo = paso.querySelector('.paso__texto');
          return 'Paso ' + numero + '. ' + TF.textoParaLeer(titulo) + ' ' + TF.textoParaLeer(cuerpo);
        });
        if (!boton) return;
        titulo.parentNode.insertBefore(el('div', { class: 'paso__escuchar' }, [boton]), titulo.nextSibling);
      })(pasos[i], i + 1);
    }
    if (hayVoz) window.addEventListener('pagehide', function () { TF.voz.parar(); });
  }


  /* 7. TABI Y SUS MENSAJES ================================================ */

  // Qué gesto de Tabi y qué título lleva cada tipo de mensaje.
  var GESTO_TABI = { bien: 'bien', casi: 'pensando', pista: 'pensando', hola: 'hola' };
  var TITULOS_TABI = { bien: '¡Muy bien!', casi: 'Casi. Prueba otra vez.', pista: 'Una pista', hola: '' };

  // Devuelve el redondel blanco con la imagen de Tabi (decorativa: alt vacío).
  // gesto: 'hola' | 'bien' | 'pensando'.  tamano: 'pequeno' | '' | 'grande'.
  TF.tabi = function (gesto, tamano) {
    if (gesto !== 'bien' && gesto !== 'pensando') gesto = 'hola';
    return el('span', { class: 'tabi' + (tamano ? ' tabi--' + tamano : '') }, [
      el('img', { src: TF.url('assets/img/tabi-' + gesto + '.png'), width: '512', height: '512', alt: '' })
    ]);
  };

  // Muestra en «contenedor» un mensaje junto a Tabi. Sustituye al mensaje anterior.
  //   TF.mensaje(caja, { tipo: 'bien' | 'casi' | 'pista' | 'hola', titulo: '…', texto: '…', compacto: true })
  //   TF.mensaje(caja, null)  → lo quita.
  // El contenedor debe traer aria-live="polite" ya en el HTML. Si le falta se le pone aquí,
  // pero algunos lectores de pantalla no anuncian entonces el primer mensaje.
  TF.mensaje = function (contenedor, opciones) {
    contenedor = resolver(contenedor);
    if (!contenedor) return null;
    if (!contenedor.hasAttribute('aria-live')) contenedor.setAttribute('aria-live', 'polite');
    vaciar(contenedor);
    if (!opciones) return null;
    if (typeof opciones === 'string') opciones = { texto: opciones };
    var tipo = GESTO_TABI[opciones.tipo] ? opciones.tipo : 'hola';
    var titulo = opciones.titulo !== undefined ? opciones.titulo : TITULOS_TABI[tipo];

    var cuerpo = el('div', { class: 'tabi-mensaje__cuerpo' });
    if (titulo) cuerpo.appendChild(el('p', { class: 'tabi-mensaje__titulo', html: tipo === 'bien' ? icono('check') : '' }, [el('span', { texto: titulo })]));
    if (opciones.texto) cuerpo.appendChild(el('p', { class: 'tabi-mensaje__texto', texto: opciones.texto }));

    var caja = el('div', { class: 'tabi-mensaje tabi-mensaje--' + tipo + (opciones.compacto ? ' tabi-mensaje--compacto' : '') }, [
      TF.tabi(GESTO_TABI[tipo], opciones.compacto ? 'pequeno' : ''),
      cuerpo
    ]);
    contenedor.appendChild(caja);
    return caja;
  };


  /* 8. MAQUETA DE TABLET ================================================== */

  var NAV_TABLET = [
    { id: 'atras', nombre: 'Atrás', svg: '<path d="M15.5 5.5 6.5 12l9 6.5z"/>' },
    { id: 'inicio', nombre: 'Inicio', svg: '<circle cx="12" cy="12" r="6.5"/>' },
    { id: 'recientes', nombre: 'Recientes', svg: '<rect x="6" y="6" width="12" height="12" rx="2"/>' }
  ];

  // Pinta (o repinta) la barra de estado: hora, wifi y batería.
  //   TF.pintarEstado(elemento, { hora: '10:30', bateria: 80, wifi: true })
  // Sin datos, usa data-hora, data-bateria y data-wifi="no" del propio elemento.
  TF.pintarEstado = function (estado, datos) {
    estado = resolver(estado);
    if (!estado) return;
    datos = datos || {};
    var hora = datos.hora || estado.getAttribute('data-hora') || '10:30';
    var bateria = datos.bateria !== undefined ? datos.bateria : estado.getAttribute('data-bateria');
    bateria = Math.max(0, Math.min(100, bateria === null || bateria === '' ? 80 : Number(bateria)));
    var wifi = datos.wifi !== undefined ? !!datos.wifi : estado.getAttribute('data-wifi') !== 'no';
    estado.setAttribute('data-hora', hora);
    estado.setAttribute('data-bateria', String(bateria));
    estado.setAttribute('data-wifi', wifi ? 'si' : 'no');
    var ancho = Math.round(19 * bateria) / 100;
    estado.innerHTML =
      '<span class="tablet__hora">' + hora + '</span>' +
      '<span class="tablet__iconos">' +
        '<span class="tablet__wifi' + (wifi ? '' : ' tablet__wifi--no') + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
          '<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M6 12.8a9 9 0 0 1 12 0"/><path d="M9.3 16.3a4.2 4.2 0 0 1 5.4 0"/><circle cx="12" cy="19.6" r="1.1" fill="currentColor"/></svg></span>' +
        '<span class="tablet__bateria"><svg viewBox="0 0 30 16" aria-hidden="true" focusable="false">' +
          '<rect x="1" y="1.5" width="24" height="13" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
          '<rect x="26.5" y="5" width="2.5" height="6" rx="1" fill="currentColor"/>' +
          '<rect class="tablet__bateria-nivel" x="3.5" y="4" width="' + ancho + '" height="8" rx="1.5" fill="' + (bateria <= 20 ? '#D9452B' : 'currentColor') + '"/></svg>' +
          '<span class="tablet__bateria-texto">' + bateria + ' %</span></span>' +
      '</span>';
  };

  function pintarNavTablet(nav, soloDibujo) {
    NAV_TABLET.forEach(function (b) {
      var svg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + b.svg + '</svg>';
      nav.appendChild(soloDibujo
        ? el('span', { class: 'tablet__nav-boton', 'data-nav': b.id, html: svg })
        : el('button', { type: 'button', class: 'tablet__nav-boton', 'data-nav': b.id, 'aria-label': b.nombre, html: svg }));
    });
  }

  // Ajusta el tamaño de letra de la maqueta a su ancho real: así todo lo de dentro,
  // medido en em, crece y encoge con ella. Deja también la medida en la variable --em.
  function ajustarTablet(tablet) {
    var ancho = tablet.getBoundingClientRect().width;
    if (!ancho) return;
    var anchoEnEm = parseFloat(window.getComputedStyle(tablet).getPropertyValue('--tf-ancho-em')) || 42;
    var px = Math.round((ancho / anchoEnEm) * 100) / 100;
    if (tablet.__tfEm === px) return;
    tablet.__tfEm = px;
    tablet.style.fontSize = px + 'px';
    tablet.style.setProperty('--em', px + 'px');
  }

  var vigilante = null;
  if ('ResizeObserver' in window) {
    try {
      vigilante = new window.ResizeObserver(function (entradas) {
        for (var i = 0; i < entradas.length; i++) ajustarTablet(entradas[i].target);
      });
    } catch (e) { vigilante = null; }
  }

  // Prepara todas las maquetas .tablet que haya dentro de «raizDom» (o de la página):
  // rellena .tablet__estado y .tablet__nav si están vacíos y ajusta la escala.
  // Llámalo otra vez si creas una maqueta nueva con JavaScript.
  TF.prepararTablets = function (raizDom) {
    var ambito = resolver(raizDom) || document;
    var tablets = ambito.querySelectorAll('.tablet');
    for (var i = 0; i < tablets.length; i++) {
      var t = tablets[i];
      if (!t.__tfLista) {
        t.__tfLista = true;
        var soloDibujo = t.getAttribute('role') === 'img' || t.getAttribute('aria-hidden') === 'true';
        var estado = t.querySelector('.tablet__estado');
        if (estado && !estado.firstElementChild && !estado.textContent.trim()) TF.pintarEstado(estado);
        var nav = t.querySelector('.tablet__nav');
        if (nav && !nav.firstElementChild) pintarNavTablet(nav, soloDibujo);
        if (vigilante) vigilante.observe(t);
      }
      ajustarTablet(t);
    }
  };

  window.addEventListener('resize', function () { TF.prepararTablets(); });
  window.addEventListener('orientationchange', function () { window.setTimeout(function () { TF.prepararTablets(); }, 250); });
  window.addEventListener('load', function () { TF.prepararTablets(); });


  /* 9. MISIONES =========================================================== */

  // Prácticas guiadas del tipo «1. Abre la app Cámara. 2. Vuelve atrás…».
  //
  //   var m = TF.crearMisiones(contenedor, [
  //     { id: 'camara', texto: 'Abre la app Cámara', pista: 'Busca el dibujo de una cámara.', hecho: '¡Eso es!' },
  //     { id: 'atras', texto: 'Vuelve atrás', pista: 'Es el botón del triángulo.' }
  //   ], { alTerminar: function () { TF.practicaTerminada(3); } });
  //
  // Cada misión: texto y pista (los dos hacen falta), hecho (opcional) y los datos propios
  // que quieras (id, parte…). Opciones: alTerminar(), alCompletar(indice, mision),
  // tituloLista ('Tus misiones') y textoFinal.
  //
  // Coloca la misión actual (muy destacada) AL PRINCIPIO del contenedor y la lista
  // de misiones AL FINAL. Lo que el contenedor ya tuviera (tu simulador) queda en medio.
  // Llámalo UNA sola vez por contenedor; para volver a empezar, usa m.reiniciar().
  //
  //   m.completar('¡Bien!')  la misión actual está hecha; pasa a la siguiente (el texto es opcional)
  //   m.casi()           fallo amable: «Casi. Prueba otra vez.» y la pista de la misión
  //   m.casi('texto')    lo mismo, pero con tu texto en lugar de la pista
  //                      (devuelve false si no ha contado: ver «doble toque» más abajo)
  //   m.pista()          muestra la pista de la misión actual
  //   m.limpiar()        quita el mensaje que haya a la vista (y vuelve el botón de la pista)
  //   m.es('camara')     true si la misión actual tiene ese id ({ id: 'camara', texto: … })
  //   m.actual()         { indice, mision } o null si ya no quedan
  //   m.indice()         número de misiones hechas (0, 1, 2…)
  //   m.terminado()      true si están todas hechas
  //   m.reiniciar()      vuelve a empezar
  //   m.total            cuántas hay
  //   m.elemento         la caja amarilla de la misión (.mision-actual), por si hay que medirla
  //
  // El botón «Dame una pista» se esconde mientras hay una pista o un «Casi» a la vista.
  // Si al cambiar el mensaje la caja no cabe en su hueco, la página se recoloca sola para
  // que lo de debajo (tu simulador) no se mueva en la pantalla: ver sinSalto().
  //
  // Doble toque: mucha gente toca dos veces seguidas sin querer. Por eso, durante los
  // 0,8 segundos que siguen a un acierto, m.casi() no hace nada y devuelve false.
  var MARGEN_DOBLE_TOQUE = 800;

  TF.crearMisiones = function (contenedor, misiones, opciones) {
    contenedor = resolver(contenedor);
    opciones = opciones || {};
    var lista = (misiones || []).map(function (m) { return typeof m === 'string' ? { texto: m } : m; });
    var total = lista.length;
    var hechas = 0;
    var ultimoAcierto = 0;

    var etiqueta = el('p', { class: 'mision-actual__etiqueta' });
    var texto = el('p', { class: 'mision-actual__texto' });
    var respuesta = el('div', { class: 'mision-actual__respuesta', 'aria-live': 'polite' });
    var botonPista = el('button', { type: 'button', class: 'boton boton--suave mision-actual__pista', html: icono('bombilla') + '<span>Dame una pista</span>' });
    var caja = el('div', { class: 'mision-actual' }, [etiqueta, texto, respuesta, botonPista]);
    // La caja va pegada al fondo de un hueco de alto reservado (.mision-hueco): cuando sale
    // un mensaje, la caja crece hacia arriba y el simulador de debajo NO se mueve.
    var hueco = el('div', { class: 'mision-hueco' }, [caja]);

    var ol = el('ol');
    var cajaLista = el('div', { class: 'misiones-lista' }, [
      el('h3', { class: 'misiones-lista__titulo', texto: opciones.tituloLista || 'Tus misiones' }),
      ol
    ]);

    // El botón de la pista se esconde mientras hay una pista o un «Casi» a la vista.
    function esconderPista(si) { botonPista.classList.toggle('mision-actual__pista--oculta', !!si); }

    // Hace un cambio en la caja de la misión sin que lo de debajo (el simulador) se mueva
    // en la pantalla. Si la caja ya no cabe en su hueco, el hueco crece (o vuelve a encoger):
    // se mide dónde acababa antes y dónde acaba después, y se desplaza la página esa
    // diferencia, al instante. El navegador no lo compensa por su cuenta: en la zona de las
    // misiones su «anclaje» está apagado (.zona-misiones), y así pasa igual en Chrome y Safari.
    // La página se desplaza por píxeles enteros: los decimales que sobran se guardan en «resto»
    // para la vez siguiente, y así no se van sumando desajustes de un toque a otro.
    var resto = 0;
    function sinSalto(cambio) {
      var antes = hueco.getBoundingClientRect().bottom;
      cambio();
      resto += hueco.getBoundingClientRect().bottom - antes;
      var paso = Math.round(resto);
      if (paso) { moverVista(paso); resto -= paso; }
    }

    function pintar() {
      var fin = hechas >= total;
      caja.classList.toggle('mision-actual--terminada', fin);
      esconderPista(false);
      if (fin) {
        etiqueta.textContent = total === 1 ? 'Misión terminada' : 'Misiones terminadas';
        texto.textContent = opciones.textoFinal || (total === 1 ? '¡Misión hecha!' : '¡Has hecho las ' + total + ' misiones!');
        botonPista.hidden = true;
      } else {
        etiqueta.textContent = 'Tu misión ahora · ' + (hechas + 1) + ' de ' + total;
        texto.textContent = lista[hechas].texto;
        botonPista.hidden = !lista[hechas].pista;
      }
      vaciar(ol);
      lista.forEach(function (m, i) {
        var estado = i < hechas ? 'hecha' : (i === hechas ? 'actual' : 'pendiente');
        var prefijo = estado === 'hecha' ? 'Hecha: ' : (estado === 'actual' ? 'Ahora: ' : 'Después: ');
        ol.appendChild(el('li', { class: 'mision mision--' + estado }, [
          el('span', { class: 'mision__marca', 'aria-hidden': 'true', html: estado === 'hecha' ? icono('check') : String(i + 1) }),
          el('span', null, [el('span', { class: 'oculto-visual', texto: prefijo }), m.texto])
        ]));
      });
    }

    var api = {
      total: total,
      elemento: caja,
      indice: function () { return hechas; },
      terminado: function () { return hechas >= total; },
      actual: function () { return hechas < total ? { indice: hechas, mision: lista[hechas] } : null; },
      es: function (id) { return hechas < total && lista[hechas].id === id; },

      completar: function (mensaje) {
        if (hechas >= total) return true;
        var hecha = lista[hechas];
        var indiceHecha = hechas;
        hechas++;
        ultimoAcierto = Date.now();
        var fin = hechas >= total;
        sinSalto(function () {
          pintar();
          // La felicitación habla de la misión ANTERIOR: por eso va encima de la misión nueva.
          caja.classList.add('mision-actual--acierto');
          var aviso = TF.mensaje(respuesta, { tipo: 'bien', titulo: mensaje || hecha.hecho || '¡Muy bien!', compacto: true });
          if (aviso && !fin) aviso.appendChild(el('span', { class: 'oculto-visual', texto: 'Tu misión ahora: ' + lista[hechas].texto }));
        });
        if (typeof opciones.alCompletar === 'function') opciones.alCompletar(indiceHecha, hecha);
        if (fin && typeof opciones.alTerminar === 'function') opciones.alTerminar();
        return fin;
      },

      casi: function (textoPropio) {
        if (hechas >= total) return false;
        if (Date.now() - ultimoAcierto < MARGEN_DOBLE_TOQUE) return false;   // segundo toque de un doble toque
        var pista = lista[hechas].pista || '';
        var texto = textoPropio !== undefined ? textoPropio : (pista || 'Mira con calma y prueba otra cosa.');
        sinSalto(function () {
          caja.classList.remove('mision-actual--acierto');
          TF.mensaje(respuesta, { tipo: 'casi', texto: texto, compacto: true });
          esconderPista(true);               // con texto propio también: el mensaje ya es una pista
        });
        return true;
      },

      pista: function () {
        if (hechas >= total || !lista[hechas].pista) return;
        var textoPista = lista[hechas].pista;
        sinSalto(function () {
          caja.classList.remove('mision-actual--acierto');
          TF.mensaje(respuesta, { tipo: 'pista', titulo: 'Pista', texto: textoPista, compacto: true });
          esconderPista(true);
        });
      },

      // Quita el mensaje que haya a la vista (un «Casi» que ya no viene a cuento, por ejemplo).
      limpiar: function () {
        sinSalto(function () {
          caja.classList.remove('mision-actual--acierto');
          TF.mensaje(respuesta, null);
          esconderPista(false);
        });
      },

      reiniciar: function () {
        hechas = 0;
        ultimoAcierto = 0;
        sinSalto(function () {
          caja.classList.remove('mision-actual--acierto');
          TF.mensaje(respuesta, null);
          pintar();
        });
      }
    };

    botonPista.addEventListener('click', api.pista);
    if (contenedor) {
      // Si alguien llama dos veces sobre el mismo contenedor, no se duplican las cajas.
      for (var v = contenedor.children.length - 1; v >= 0; v--) {
        var viejo = contenedor.children[v];
        if (viejo.classList.contains('mision-hueco') || viejo.classList.contains('misiones-lista')) contenedor.removeChild(viejo);
      }
      contenedor.insertBefore(hueco, contenedor.firstChild);
      contenedor.appendChild(cajaLista);
      contenedor.classList.add('zona-misiones');      // apaga el «anclaje» del navegador: ver sinSalto()
    }
    pintar();
    return api;
  };


  /* 10. TEST ============================================================== */

  // Preguntas de elegir, una cada vez.
  //
  //   var t = TF.crearTest(contenedor, {
  //     preguntas: [{
  //       pregunta: '¿Para qué sirve la app Cámara?',
  //       imagen: 'ruta.jpg', alt: '…',          (opcional)
  //       dibujo: '<svg>…</svg>',                (opcional, HTML propio)
  //       opciones: [
  //         { texto: 'Para hacer fotos', icono: '📷', correcta: true },
  //         { texto: 'Para escribir cartas', icono: '✉️', pista: 'Eso es el correo.' }
  //       ],
  //       explicacion: 'Con la cámara haces fotos y vídeos.',
  //       pista: 'Piensa en el dibujo de la app.'
  //     }],
  //     barajar: true,                            (opcional: desordena las opciones)
  //     resumenFinal: false,                      (opcional: al terminar no pinta «Has contestado
  //                                                las N preguntas…»; el test se esconde y ya está)
  //     alTerminar: function (r) { r.total; r.aciertosALaPrimera; }
  //   });
  //   t.reiniciar()   vuelve a la primera pregunta
  //
  // OJO: vacía el contenedor (dale uno solo para el test). Tras tocar «Siguiente», los toques
  // del primer medio segundo no cuentan: así un doble toque no contesta la pregunta nueva.
  // Tras tocar «Terminar» pasa lo mismo en toda la página: lo que salga en ese sitio (el panel
  // «¡Lo has conseguido!», un diploma…) no recibe el segundo toque de un doble toque.
  var MARGEN_SIGUIENTE = 500;

  // Durante «ms» milisegundos, ningún toque ni clic de la página hace nada.
  function pararToques(ms) {
    var hasta = Date.now() + ms;
    function parar(ev) {
      if (Date.now() < hasta) { ev.preventDefault(); ev.stopPropagation(); }
      else quitar();
    }
    function quitar() { document.removeEventListener('click', parar, true); }
    document.addEventListener('click', parar, true);
    window.setTimeout(quitar, ms);
  }

  TF.crearTest = function (contenedor, config) {
    contenedor = resolver(contenedor);
    config = config || {};
    var preguntas = config.preguntas || [];
    var total = preguntas.length;
    var nivel = config.nivelTitulo || 3;
    var indice = 0;
    var aciertosALaPrimera = 0;

    var caja = el('div', { class: 'test' });
    if (contenedor) { vaciar(contenedor); contenedor.appendChild(caja); }

    function pintarCabecera() {
      caja.appendChild(el('p', { class: 'test__progreso', texto: 'Pregunta ' + (indice + 1) + ' de ' + total }));
      var puntos = el('div', { class: 'test__puntos', 'aria-hidden': 'true' });
      for (var i = 0; i < total; i++) {
        puntos.appendChild(el('span', { class: 'test__punto' + (i < indice ? ' test__punto--hecho' : (i === indice ? ' test__punto--actual' : '')) }));
      }
      caja.appendChild(puntos);
    }

    function pintarPregunta(enfocar) {
      var p = preguntas[indice];
      var fallos = 0;
      var resuelta = false;
      var pintadaEn = enfocar ? Date.now() : 0;     // solo cuenta al llegar desde «Siguiente»
      caja.hidden = false;
      vaciar(caja);
      pintarCabecera();

      var titulo = el('h' + nivel, { class: 'test__pregunta', tabindex: '-1', texto: p.pregunta });
      caja.appendChild(titulo);
      if (p.imagen) caja.appendChild(el('div', { class: 'test__dibujo' }, [el('img', { src: p.imagen, alt: p.alt || '', width: p.ancho || '1200', height: p.alto || '800' })]));
      if (p.dibujo) caja.appendChild(el('div', { class: 'test__dibujo', html: p.dibujo }));

      var zonaOpciones = el('div', { class: 'test__opciones' });
      var respuesta = el('div', { class: 'test__respuesta', 'aria-live': 'polite' });
      var acciones = el('div', { class: 'test__acciones' });
      var botones = [];

      (config.barajar ? TF.barajar(p.opciones) : p.opciones).forEach(function (op) {
        var estado = el('span', { class: 'test__opcion-estado' });
        var adorno = null;
        if (op.imagen) adorno = el('img', { class: 'test__opcion-imagen', src: op.imagen, alt: op.alt || '' });
        else if (op.icono) adorno = el('span', { class: 'test__opcion-icono', 'aria-hidden': 'true', html: op.icono });
        var boton = el('button', { type: 'button', class: 'test__opcion' }, [adorno, el('span', { class: 'test__opcion-texto', texto: op.texto }), estado]);
        botones.push(boton);

        boton.addEventListener('click', function () {
          if (resuelta || boton.disabled) return;
          if (Date.now() - pintadaEn < MARGEN_SIGUIENTE) return;     // segundo toque de un doble toque en «Siguiente»
          if (op.correcta) {
            resuelta = true;
            if (fallos === 0) aciertosALaPrimera++;
            boton.classList.add('test__opcion--correcta');
            estado.innerHTML = icono('check') + '<span>Correcta</span>';
            botones.forEach(function (b) {
              b.disabled = true;
              if (b !== boton && !b.classList.contains('test__opcion--fallada')) b.classList.add('test__opcion--apagada');
            });
            TF.mensaje(respuesta, { tipo: 'bien', titulo: '¡Muy bien!', texto: p.explicacion || '' });
            var ultima = indice === total - 1;
            var siguiente = el('button', {
              type: 'button',
              class: 'boton boton--principal',
              html: '<span>' + (ultima ? 'Terminar' : 'Siguiente') + '</span>' + icono('flecha-der')
            });
            siguiente.addEventListener('click', function () {
              if (ultima) terminar(); else { indice++; pintarPregunta(true); }
            });
            acciones.appendChild(siguiente);
            try { siguiente.focus(); } catch (e) { /* nada */ }
          } else {
            fallos++;
            boton.disabled = true;
            boton.classList.add('test__opcion--fallada');
            estado.textContent = 'Esta no';
            TF.mensaje(respuesta, { tipo: 'casi', texto: op.pista || p.pista || 'Mira las otras respuestas con calma.' });
            // En un móvil, la pista puede quedar por debajo de la pantalla: se acerca lo justo para verla.
            var abajo = respuesta.getBoundingClientRect().bottom;
            if (abajo > (window.innerHeight || document.documentElement.clientHeight)) TF.irA(respuesta, 'nearest');
          }
        });
        zonaOpciones.appendChild(boton);
      });

      caja.appendChild(zonaOpciones);
      caja.appendChild(respuesta);
      caja.appendChild(acciones);
      if (enfocar) { try { titulo.focus(); } catch (e) { /* nada */ } TF.irA(caja, 'nearest'); }
    }

    function terminar() {
      var resultado = { total: total, aciertosALaPrimera: aciertosALaPrimera };
      pararToques(MARGEN_SIGUIENTE);                // segundo toque de un doble toque en «Terminar»
      vaciar(caja);
      if (config.resumenFinal === false) {
        caja.hidden = true;                         // el resultado lo cuenta la página a su manera
      } else {
        // Solo se cuenta lo bueno: nada de fallos ni de puntos negativos.
        var frase = aciertosALaPrimera === total ? (total === 1 ? '¡Y a la primera!' : '¡Y todas a la primera!')
          : (aciertosALaPrimera > 0 ? 'Acertaste ' + aciertosALaPrimera + ' a la primera.' : 'Has llegado hasta el final.');
        caja.appendChild(el('div', { class: 'test__final' }, [
          el('h' + nivel, { class: 'test__pregunta', tabindex: '-1', texto: total === 1 ? 'Has contestado la pregunta' : 'Has contestado las ' + total + ' preguntas' }),
          el('p', { texto: frase })
        ]));
      }
      if (typeof config.alTerminar === 'function') config.alTerminar(resultado);
    }

    if (total) pintarPregunta(false);

    return {
      elemento: caja,
      total: total,
      reiniciar: function () {
        indice = 0;
        aciertosALaPrimera = 0;
        if (total) pintarPregunta(false);
      }
    };
  };


  /* 11. FIN DE PRÁCTICA Y CELEBRACIÓN ===================================== */

  // Confeti suave dentro de «contenedor». No hace nada si se pidió menos movimiento.
  TF.celebrar = function (contenedor) {
    contenedor = resolver(contenedor);
    if (!contenedor || TF.sinMovimiento()) return;
    try { if (window.getComputedStyle(contenedor).position === 'static') contenedor.style.position = 'relative'; } catch (e) { /* nada */ }
    var colores = ['#1E4FD8', '#FFB703', '#2E9E5B', '#F28B6E', '#7B3FC4'];
    var capa = el('div', { class: 'confeti', 'aria-hidden': 'true' });
    for (var i = 0; i < 30; i++) {
      var trozo = document.createElement('i');
      trozo.style.left = (Math.random() * 96 + 2) + '%';
      trozo.style.background = colores[i % colores.length];
      trozo.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
      trozo.style.animationDuration = (2 + Math.random() * 1.4).toFixed(2) + 's';
      if (i % 3 === 0) { trozo.style.borderRadius = '50%'; trozo.style.height = '10px'; }
      capa.appendChild(trozo);
    }
    contenedor.appendChild(capa);
    window.setTimeout(function () { if (capa.parentNode) capa.parentNode.removeChild(capa); }, 4600);
  };

  // Llama a esto cuando el usuario termina la práctica de la lección n.
  // Marca la lección como hecha y enseña el panel «¡Lo has conseguido!».
  //   TF.practicaTerminada(3, { alRepetir: function () { … volver a empezar … } })
  //   TF.practicaTerminada('reto', { alRepetir: … })   → marca el reto final; el botón lleva al inicio
  // Opciones: alRepetir (función), contenedor (dónde poner el panel; por defecto, la sección .practica),
  // tabi: false (sin la Tabi grande) y contenido (un elemento tuyo, o su selector, que se coloca
  // dentro del panel, justo antes de los botones: un diploma, por ejemplo).
  // Devuelve el panel (.fin-practica). Dentro lleva, por este orden: la Tabi (.tabi), el título
  // (.fin-practica__titulo), el texto (.fin-practica__texto), tu contenido y los botones (.botones).
  var ESPERA_FIN = 700;      // para que dé tiempo a ver el último cambio del simulador

  TF.practicaTerminada = function (n, opciones) {
    opciones = opciones || {};
    var esReto = n === 'reto';
    if (!esReto) n = Number(n);
    TF.progreso.completar(n);
    var leccion = esReto ? null : TF.leccion(n);
    var siguiente = leccion ? TF.leccion(n + 1) : null;
    var donde = resolver(opciones.contenedor) || document.getElementById('practica') || document.querySelector('.practica') || document.querySelector('main') || document.body;

    var viejo = donde.querySelector('.fin-practica');
    if (viejo) viejo.parentNode.removeChild(viejo);

    var titulo = el('h3', { class: 'fin-practica__titulo', tabindex: '-1', texto: '¡Lo has conseguido!' });
    var textoFin = leccion
      ? 'Has terminado la lección ' + leccion.n + ': «' + leccion.titulo + '».'
      : (esReto ? 'Has superado el reto final.' : 'Has terminado la práctica.');
    // Botón principal: la lección siguiente; tras la 8, el reto final; en el reto, el inicio.
    var enlace;
    if (leccion) {
      enlace = el('a', {
        class: 'boton boton--principal boton--grande',
        href: siguiente ? TF.url(siguiente.archivo) : TF.url(TF.PAGINAS.reto),
        html: '<span>' + (siguiente ? 'Siguiente lección' : 'Ir al reto final') + '</span>' + icono('flecha-der')
      });
    } else {
      enlace = el('a', {
        class: 'boton boton--principal boton--grande',
        href: TF.url(TF.PAGINAS.portada),
        html: icono('casa') + '<span>Volver al inicio</span>'
      });
    }
    var repetir = el('button', { type: 'button', class: 'boton boton--secundario', html: icono('repetir') + '<span>' + (esReto ? 'Repetir el reto' : 'Repetir la práctica') + '</span>' });

    var panel = el('div', { class: 'fin-practica' }, [
      opciones.tabi === false ? null : TF.tabi('bien', 'grande'),
      titulo,
      el('p', { class: 'fin-practica__texto', texto: textoFin }),
      resolver(opciones.contenido),
      el('div', { class: 'botones botones--centro' }, [enlace, repetir])
    ]);

    repetir.addEventListener('click', function () {
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      if (typeof opciones.alRepetir === 'function') {
        opciones.alRepetir();
        var zona = document.getElementById('practica') || donde;
        TF.irA(zona, 'start');
      } else {
        try { window.location.hash = 'practica'; } catch (e) { /* nada */ }
        window.location.reload();
      }
    });

    donde.appendChild(panel);
    TF.celebrar(panel);
    TF.anunciar('¡Lo has conseguido! ' + textoFin);
    window.setTimeout(function () {
      if (!panel.parentNode) return;                 // ya se ha tocado «Repetir»
      try { titulo.focus({ preventScroll: true }); } catch (e) { /* nada */ }
      // Un panel más alto que la ventana se enseña desde su principio: que no se pierda el título.
      var alto = panel.getBoundingClientRect().height;
      var ventana = window.innerHeight || document.documentElement.clientHeight;
      TF.irA(panel, alto > ventana - 32 ? 'start' : 'center');
    }, ESPERA_FIN);
    return panel;
  };


  /* 12. PORTADA (index.html) ============================================== */

  // El HTML de la portada trae las tarjetas escritas; aquí solo se añade el progreso.
  function pintarPortada() {
    var hechas = TF.progreso.lista();
    var total = TF.progreso.total;
    var falta = TF.progreso.siguiente();

    // Botón principal
    var boton = document.querySelector('[data-tf-empezar]');
    if (boton) {
      var rotulo = boton.querySelector('[data-tf-empezar-texto]') || boton;
      if (falta === null) {
        boton.setAttribute('href', TF.url(TF.PAGINAS.reto));
        rotulo.textContent = 'Ir al reto final';
      } else {
        boton.setAttribute('href', TF.url(TF.leccion(falta).archivo));
        rotulo.textContent = (hechas.length ? 'Seguir por la lección ' : 'Empezar por la lección ') + falta;
      }
    }

    // Texto y barra
    var caja = document.querySelector('[data-tf-progreso]');
    if (caja) {
      vaciar(caja);
      var frase = hechas.length === 1 ? 'Has hecho 1 de ' + total + ' lecciones' : 'Has hecho ' + hechas.length + ' de ' + total + ' lecciones';
      caja.appendChild(el('p', { class: 'progreso__texto', texto: frase }));
      var barra = el('div', { class: 'progreso__barra', role: 'img', 'aria-label': frase });
      TF.LECCIONES.forEach(function (l) {
        barra.appendChild(el('span', { class: 'progreso__tramo' + (hechas.indexOf(l.n) >= 0 ? ' progreso__tramo--hecho' : ''), html: icono('check') }));
      });
      caja.appendChild(barra);
      caja.hidden = hechas.length === 0;      // antes de empezar no hace falta una barra vacía
    }

    // Marca «Hecha» en las tarjetas
    var tarjetas = document.querySelectorAll('[data-tf-tarjeta]');
    for (var i = 0; i < tarjetas.length; i++) {
      var t = tarjetas[i];
      var clave = t.getAttribute('data-tf-tarjeta');
      var hecha = TF.progreso.estaCompletada(clave === 'reto' ? 'reto' : Number(clave));
      var marca = t.querySelector('.tarjeta-leccion__hecha');
      if (marca) marca.parentNode.removeChild(marca);
      t.classList.toggle(clave === 'reto' ? 'tarjeta-extra--hecha' : 'tarjeta-leccion--hecha', hecha);
      if (hecha) {
        var hueco = t.querySelector('.tarjeta-leccion__cuerpo, .tarjeta-extra__cuerpo') || t;
        hueco.appendChild(el('span', { class: 'tarjeta-leccion__hecha', html: icono('check') + '<span>' + (clave === 'reto' ? 'Conseguido' : 'Hecha') + '</span>' }));
      }
    }
  }
  TF.pintarPortada = pintarPortada;

  // «Borrar mi progreso», con la pregunta de confirmación en la propia página.
  function montarBorrado() {
    var abrir = document.querySelector('[data-tf-borrar]');
    var caja = document.querySelector('[data-tf-borrar-caja]');
    var si = document.querySelector('[data-tf-borrar-si]');
    var no = document.querySelector('[data-tf-borrar-no]');
    var mensaje = document.querySelector('[data-tf-borrar-mensaje]');
    if (!abrir || !caja || !si || !no) return;

    function cerrar() { caja.hidden = true; abrir.hidden = false; abrir.setAttribute('aria-expanded', 'false'); }
    abrir.addEventListener('click', function () {
      caja.hidden = false;
      abrir.hidden = true;
      abrir.setAttribute('aria-expanded', 'true');
      if (mensaje) mensaje.textContent = '';
      try { no.focus(); } catch (e) { /* nada */ }
    });
    no.addEventListener('click', function () { cerrar(); try { abrir.focus(); } catch (e) { /* nada */ } });
    si.addEventListener('click', function () {
      TF.progreso.reiniciar();
      pintarPortada();
      cerrar();
      if (mensaje) mensaje.textContent = 'Hecho. Tu progreso está borrado.';
      try { abrir.focus(); } catch (e) { /* nada */ }
    });
  }


  /* 13. ARRANQUE ========================================================== */

  function arrancar() {
    montarCabecera();
    montarNavLeccion();
    montarPie();
    montarEscuchar();
    TF.prepararTablets();
    if (document.body.getAttribute('data-pagina') === 'portada') {
      pintarPortada();
      montarBorrado();
      // Al volver atrás desde una lección, el navegador puede enseñar la portada guardada.
      window.addEventListener('pageshow', pintarPortada);
    }
  }

  // Con «defer» la página ya está leída cuando llega aquí; por si acaso, se comprueba.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
