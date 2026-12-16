/* ==========================================================================
   RETO FINAL — diez preguntas de repaso y, al terminar, el diploma.
   Usa lo común: TF.crearTest, TF.practicaTerminada, TF.leer y TF.guardar.

   Cómo conviven el diploma y el panel «¡Lo has conseguido!» de comun.js:
   hay UNA sola celebración. Al terminar se llama a TF.practicaTerminada('reto')
   con dos opciones: «contenido» coloca el premio (resultado, diploma, nombre e
   imprimir) DENTRO del panel, entre su texto y sus botones «Volver al inicio» y
   «Repetir el reto»; «tabi: false» quita la Tabi grande, que ya está en el diploma.
   De llevar la vista hasta el panel se encarga comun.js.
   ========================================================================== */
(function () {
  'use strict';

  var TF = window.TF;
  var seccion = document.getElementById('practica');
  var zonaTest = document.getElementById('reto-test');
  var premio = document.getElementById('reto-premio');
  if (!TF || !seccion || !zonaTest || !premio) return;

  var titulo = document.getElementById('practica-titulo');
  var entrada = document.getElementById('reto-entrada');
  var cajaYa = document.getElementById('reto-ya');
  var botonVer = document.getElementById('reto-ver-diploma');
  var resultado = document.getElementById('reto-resultado');
  var nombreDiploma = document.getElementById('reto-diploma-nombre');
  var fechaDiploma = document.getElementById('reto-diploma-fecha');
  var campo = document.getElementById('reto-nombre');
  var botonImprimir = document.getElementById('reto-imprimir');

  var TITULO_TEST = titulo.textContent;
  var TITULO_DIPLOMA = 'Tu diploma';
  var panel = null;              // el panel «¡Lo has conseguido!» mientras el diploma está a la vista


  /* LAS PREGUNTAS ========================================================= */

  // Dibujo propio para una respuesta (botones, gestos y teclas: un emoji no los explica bien).
  function dibujo(trazos) {
    return '<svg class="reto-icono" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + trazos + '</svg>';
  }
  var LINEA = ' fill="none" stroke="#1B2340" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
  var TECLA = '<rect x="4" y="8" width="40" height="32" rx="7" fill="#fff" stroke="#1B2340" stroke-width="3"/>';
  var ICONOS = {
    encendido: dibujo('<circle cx="24" cy="24" r="20" fill="#D9452B"/>' +
      '<path d="M17.5 17.5a9.5 9.5 0 1 0 13 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M24 12v11" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>'),
    dosDedos: dibujo('<circle cx="18" cy="30" r="6.5" fill="#1E4FD8"/><circle cx="30" cy="18" r="6.5" fill="#1E4FD8"/>' +
      '<path d="M11 37l-6 6M5 36.5V43h6.5M37 11l6-6M36.5 5H43v6.5"' + LINEA + '/>'),
    unToque: dibujo('<circle cx="24" cy="24" r="8" fill="#1E4FD8"/><circle cx="24" cy="24" r="15" fill="none" stroke="#1E4FD8" stroke-width="3"/>'),
    dedoQuieto: dibujo('<circle cx="24" cy="24" r="8" fill="#1E4FD8"/>' +
      '<path d="M8 15h7M8 24h4M8 33h7M40 15h-7M40 24h-4M40 33h-7"' + LINEA + '/>'),
    circulo: dibujo('<circle cx="24" cy="24" r="15"' + LINEA + '/>'),
    triangulo: dibujo('<path d="M33 8 11 24l22 16z"' + LINEA + '/>'),
    cuadrado: dibujo('<rect x="10" y="10" width="28" height="28" rx="5"' + LINEA + '/>'),
    teclaBorrar: dibujo(TECLA + '<path d="M20 16.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H20L12 24z" fill="none" stroke="#1B2340" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="m23 20.5 7 7m0-7-7 7" fill="none" stroke="#1B2340" stroke-width="2.6" stroke-linecap="round"/>'),
    teclaMayusculas: dibujo(TECLA + '<path d="M24 14 13.5 25.5H19V33h10v-7.5h5.5z" fill="none" stroke="#1B2340" stroke-width="2.6" stroke-linejoin="round"/>'),
    teclaEspacio: dibujo('<rect x="3" y="16" width="42" height="16" rx="6" fill="#fff" stroke="#1B2340" stroke-width="3"/>' +
      '<path d="M14 21.5V26h20v-4.5" fill="none" stroke="#1B2340" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>')
  };

  // Una por tema. La respuesta buena lleva correcta: true; cada una de las otras, su pista.
  var PREGUNTAS = [
    {
      pregunta: '¿Cómo se enciende la tablet?',
      opciones: [
        { texto: 'Manteniendo pulsado el botón de encendido', icono: ICONOS.encendido, correcta: true },
        { texto: 'Pulsando los botones de volumen', icono: '🔊', pista: 'Esos botones suben y bajan el sonido. Busca el botón que está solo.' },
        { texto: 'Dándole la vuelta', icono: '🔄', pista: 'Al darle la vuelta no se enciende. Busca un botón en el borde.' }
      ],
      explicacion: 'Sin soltar el botón, espera a que la pantalla se ilumine.'
    },
    {
      pregunta: 'Queda poca batería. ¿Qué haces?',
      opciones: [
        { texto: 'Enchufar el cargador', icono: '🔌', correcta: true },
        { texto: 'Subir el brillo', icono: '☀️', pista: 'Con más luz, la batería dura menos. Busca el cable.' },
        { texto: 'Esperar a que se cargue sola', icono: '⏳', pista: 'Sola no se carga. Le hace falta un cable.' }
      ],
      explicacion: 'Enchufa el cable en la tablet y en la pared. Puedes seguir usándola.'
    },
    {
      pregunta: '¿Qué gesto hace más grande una foto?',
      opciones: [
        { texto: 'Separar dos dedos sobre la pantalla', icono: ICONOS.dosDedos, correcta: true },
        { texto: 'Dar un toque con un dedo', icono: ICONOS.unToque, pista: 'Un toque abre o elige. Para agrandar hacen falta dos dedos.' },
        { texto: 'Dejar el dedo quieto', icono: ICONOS.dedoQuieto, pista: 'Así sale un menú. Para agrandar hacen falta dos dedos.' }
      ],
      explicacion: 'Ese gesto es pellizcar. Separa los dedos para ver más grande y júntalos para ver más pequeño.'
    },
    {
      pregunta: '¿Qué botón te lleva a la pantalla de inicio?',
      opciones: [
        { texto: 'El del círculo', icono: ICONOS.circulo, correcta: true },
        { texto: 'El del triángulo', icono: ICONOS.triangulo, pista: 'El triángulo es Atrás: vuelve un paso.' },
        { texto: 'El del cuadrado', icono: ICONOS.cuadrado, pista: 'El cuadrado es Recientes: enseña lo que tienes abierto.' }
      ],
      explicacion: 'El círculo es Inicio, el botón del centro. Te lleva a la pantalla de inicio.'
    },
    {
      pregunta: '¿Dónde te conectas al wifi (se dice «güifi»)?',
      opciones: [
        { texto: 'En Ajustes', icono: '⚙️', correcta: true },
        { texto: 'En la Cámara', icono: '📷', pista: 'La cámara hace fotos. Busca la rueda con dientes.' },
        { texto: 'En el teclado', icono: '⌨️', pista: 'El teclado es para escribir. Busca la rueda con dientes.' }
      ],
      explicacion: 'Ajustes es la rueda con dientes. Allí eliges tu wifi y escribes su contraseña.'
    },
    {
      pregunta: '¿Qué tecla borra la última letra?',
      opciones: [
        { texto: 'La flecha con una equis', icono: ICONOS.teclaBorrar, correcta: true },
        { texto: 'La flecha hacia arriba', icono: ICONOS.teclaMayusculas, pista: 'Esa pone la letra siguiente en mayúscula.' },
        { texto: 'La tecla larga de abajo', icono: ICONOS.teclaEspacio, pista: 'Esa es el espacio: separa una palabra de otra.' }
      ],
      explicacion: 'Es la tecla de borrar. Cada toque quita una letra.'
    },
    {
      pregunta: '¿Qué app (se dice «ap») sirve para buscar cosas en internet?',
      opciones: [
        { texto: 'Chrome (se dice «crom»)', icono: '🌐', correcta: true },
        { texto: 'Ajustes', icono: '⚙️', pista: 'En Ajustes cambias cosas de la tablet, como el brillo. Busca el navegador.' },
        { texto: 'Fotos', icono: '🖼️', pista: 'En Fotos ves tus fotos. Busca el navegador.' }
      ],
      explicacion: 'Chrome es el navegador: la app que te enseña las páginas de internet.'
    },
    {
      pregunta: 'Quieres instalar una app nueva. ¿Adónde vas?',
      opciones: [
        { texto: 'A Play Store (se dice «plei estor»)', icono: '🛍️', correcta: true },
        { texto: 'A Maps', icono: '🗺️', pista: 'Maps enseña mapas. Busca la tienda de las apps.' },
        { texto: 'Al correo', icono: '✉️', pista: 'El correo manda cartas por internet. Busca la tienda de las apps.' }
      ],
      explicacion: 'Play Store es la tienda de las apps. Buscas la app y tocas «Instalar».'
    },
    {
      pregunta: 'Te llega: «Has ganado un premio. Toca aquí ya». ¿Qué haces?',
      opciones: [
        { texto: 'No toco y pregunto a alguien de confianza', icono: '✋', correcta: true },
        { texto: 'Toco rápido, antes de que se acabe', icono: '👆', pista: 'Meter prisa es una señal de engaño. Mejor no tocar.' },
        { texto: 'Escribo mis datos para recibirlo', icono: '📝', pista: 'Un premio de verdad no llega así. No des tus datos.' }
      ],
      explicacion: 'Casi seguro que es un engaño. Si dudas, no toques y pregunta.'
    },
    {
      pregunta: '¿A quién le dices tu contraseña?',
      opciones: [
        { texto: 'A nadie', icono: '🔒', correcta: true },
        { texto: 'A quien me la pida por mensaje', icono: '✉️', pista: 'Quien pide contraseñas por mensaje quiere engañarte.' },
        { texto: 'A quien llame diciendo que es del banco', icono: '📞', pista: 'Un banco de verdad nunca te la pide así. Es un engaño.' }
      ],
      explicacion: 'Tu contraseña es como una llave. Es solo tuya.'
    }
  ];


  /* EL DIPLOMA ============================================================ */

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // «3 de diciembre de 2026»
  function fechaEnEspanol(fecha) {
    return fecha.getDate() + ' de ' + MESES[fecha.getMonth()] + ' de ' + fecha.getFullYear();
  }

  // La fecha del diploma es la del día en que se terminó el reto (guardada); si no hay, hoy.
  function pintarFecha() {
    var guardada = Number(TF.leer('reto-fecha', 0));
    var fecha = guardada > 0 ? new Date(guardada) : new Date();
    if (isNaN(fecha.getTime())) fecha = new Date();
    fechaDiploma.textContent = fechaEnEspanol(fecha);
  }

  // El resultado se dice en positivo y sin nota: solo lo acertado a la primera.
  function pintarResultado() {
    var r = TF.leer('reto-resultado', null);
    var frase = '';
    if (r && typeof r === 'object' && r.total > 0) {
      var aciertos = Math.max(0, Math.min(Number(r.aciertos) || 0, r.total));
      frase = 'Has respondido las ' + r.total + ' preguntas.';
      if (aciertos === r.total) frase += ' ¡Todas a la primera!';
      else if (aciertos > 0) frase += ' Acertaste ' + aciertos + ' a la primera.';
    }
    resultado.textContent = frase;
  }

  function limpiarNombre(texto) {
    return String(texto || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 40);
  }

  // El nombre sale en el diploma según se escribe. Sin nombre queda una raya.
  function pintarNombre() {
    var nombre = limpiarNombre(campo.value);
    nombreDiploma.textContent = nombre;
    nombreDiploma.classList.toggle('reto-diploma__nombre--vacio', !nombre);
    if (nombre) nombreDiploma.removeAttribute('aria-hidden'); else nombreDiploma.setAttribute('aria-hidden', 'true');
    return nombre;
  }

  campo.value = limpiarNombre(TF.leer('reto-nombre', ''));
  campo.addEventListener('input', function () { TF.guardar('reto-nombre', pintarNombre()); });
  campo.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') campo.blur();          // «Hecho» en el teclado de la tablet: lo esconde
  });

  if (typeof window.print === 'function') {
    botonImprimir.addEventListener('click', function () {
      campo.blur();
      try { window.print(); } catch (e) { /* si el aparato no imprime, no pasa nada */ }
    });
  } else {
    botonImprimir.parentNode.hidden = true;
  }


  /* DEL TEST AL DIPLOMA Y VUELTA ========================================== */

  // Devuelve el premio a su sitio, escondido (comun.js quita el panel entero al repetir).
  function recogerPremio() {
    premio.hidden = true;
    seccion.appendChild(premio);
    panel = null;
  }

  function mostrarDiploma() {
    recogerPremio();
    pintarResultado();
    pintarFecha();
    pintarNombre();
    zonaTest.hidden = true;
    entrada.hidden = true;
    titulo.textContent = TITULO_DIPLOMA;
    document.body.classList.add('reto-con-diploma');      // para imprimir solo el diploma

    premio.hidden = false;
    // El premio va dentro del panel, antes de sus botones, y sin la Tabi grande (ya sale en el diploma).
    // comun.js lleva la vista al principio del panel.
    panel = TF.practicaTerminada('reto', { tabi: false, contenido: premio, alRepetir: repetir });
    cajaYa.hidden = false;
  }

  function repetir() {
    recogerPremio();
    titulo.textContent = TITULO_TEST;
    entrada.hidden = false;
    zonaTest.hidden = false;
    document.body.classList.remove('reto-con-diploma');
    test.reiniciar();
  }

  var test = TF.crearTest(zonaTest, {
    preguntas: PREGUNTAS,
    barajar: true,
    resumenFinal: false,         // el resultado se cuenta junto al diploma
    alTerminar: function (r) {
      TF.guardar('reto-resultado', { total: r.total, aciertos: r.aciertosALaPrimera });
      TF.guardar('reto-fecha', Date.now());
      mostrarDiploma();
    }
  });

  // Si el reto ya estaba superado, arriba se ofrece ver el diploma sin repetirlo.
  cajaYa.hidden = !TF.progreso.estaCompletada('reto');
  botonVer.addEventListener('click', function () {
    if (panel && panel.parentNode) { TF.irA(panel, 'start'); return; }
    mostrarDiploma();
  });
})();
