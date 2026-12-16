/* Tablet fácil · Diccionario
   Pone un botón «Escuchar» en cada palabra. Lee la palabra, cómo se dice y su explicación.
   Si el navegador no tiene voz, no pone nada: la página se lee igual. */
(function () {
  'use strict';
  var TF = window.TF;
  if (!TF || !TF.botonEscuchar) return;

  var palabras = document.querySelectorAll('.dic-palabra');
  for (var i = 0; i < palabras.length; i++) ponerEscuchar(palabras[i]);

  function ponerEscuchar(tarjeta) {
    var pie = tarjeta.querySelector('.dic-palabra__pie');
    if (!pie || pie.querySelector('.dic-palabra__escuchar')) return;
    var boton = TF.botonEscuchar(function () {
      var trozos = tarjeta.querySelectorAll('.dic-palabra__nombre, .dic-palabra__dicho, .dic-palabra__texto');
      var texto = [];
      for (var k = 0; k < trozos.length; k++) texto.push(TF.textoParaLeer(trozos[k]));
      return texto.join(' ');
    });
    if (!boton) return;
    // El botón va en su propia cajita: si el aparato no llega a hablar,
    // comun.js pone ahí mismo, debajo del botón, la nota que lo explica.
    var caja = TF.el('div', { class: 'dic-palabra__escuchar' }, [boton]);
    pie.insertBefore(caja, pie.firstChild);
  }
})();
