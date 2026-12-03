/* Microsoft Clarity: mapas de calor e gravações de sessão.
   O ID do projeto fica só aqui (Clarity > Settings > Overview > Project ID).
   Não carrega com o ID vazio nem rodando local, para não sujar os dados. */
(function () {
  'use strict';
  var CLARITY_ID = 'znau5hljz0';

  var host = location.hostname;
  if (!CLARITY_ID || host === 'localhost' || host === '127.0.0.1') return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
})();
