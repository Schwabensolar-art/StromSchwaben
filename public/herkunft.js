/* Trägt in die Anfrageformulare ein, wie jemand auf die Seite kam und wo die Anfrage begann.
   Im Browser wird dafür nichts gespeichert. Übertragen wird es erst mit dem Absenden des Formulars. */
(function () {
  var p = new URLSearchParams(location.search);
  var intern = false, vonPfad = '';

  function sauber(t) { return String(t || '').replace(/[^\wäöüÄÖÜß .:\/-]/g, '').slice(0, 80); }

  function name(t) {
    var bekannt = [
      [/instagram|^ig$/i, 'Instagram'], [/linkedin|lnkd\.in/i, 'LinkedIn'], [/facebook|^fb$/i, 'Facebook'],
      [/google/i, 'Google'], [/bing/i, 'Bing'], [/duckduckgo/i, 'DuckDuckGo'], [/ecosia/i, 'Ecosia'],
      [/chatgpt|openai/i, 'ChatGPT'], [/perplexity/i, 'Perplexity']
    ];
    for (var i = 0; i < bekannt.length; i++) if (bekannt[i][0].test(t)) return bekannt[i][1];
    return sauber(t);
  }

  function quelle() {
    if (p.get('quelle')) return sauber(p.get('quelle'));
    if (p.get('gclid')) return 'Google Ads';
    if (p.get('utm_source')) return name(p.get('utm_source')) + (p.get('utm_medium') ? ' / ' + sauber(p.get('utm_medium')) : '');
    if (!document.referrer) return 'Direkt oder unbekannt';
    try {
      var r = new URL(document.referrer);
      if (r.host === location.host) { intern = true; vonPfad = r.pathname; return 'Nicht erkennbar'; }
      return name(r.hostname.replace(/^www\./, ''));
    } catch (e) { return 'Direkt oder unbekannt'; }
  }

  var q = quelle();
  var start = location.pathname === '/' || location.pathname === '/index.html';

  function fuelle(feld, wert) {
    document.querySelectorAll('input[type="hidden"][name="' + feld + '"]').forEach(function (el) { el.value = wert; });
  }

  var formular = document.querySelector('input[type="hidden"][name="quelle"]');

  if (formular) {
    fuelle('quelle', q);
    fuelle('seite', sauber(p.get('seite')) || (!start ? sauber(location.pathname) : intern ? sauber(vonPfad) : 'Startseite'));
    if (p.has('quelle') || p.has('seite')) {
      p.delete('quelle'); p.delete('seite');
      var rest = p.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    }
  }

  /* Herkunft erst beim Klick auf einen Link zu einer anderen Seite mit Formular mitgeben */
  function mitgeben(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.host !== location.host || a.pathname === location.pathname) return;
    if (['/solar/', '/klima/', '/solar-und-klima/', '/filderstadt/', '/stuttgart/', '/esslingen/', '/karlsruhe/'].indexOf(a.pathname) > -1) {
      if (q !== 'Nicht erkennbar') a.search = '?quelle=' + encodeURIComponent(q);
      return;
    }
    if (start || a.hash !== '#kontakt' || (a.pathname !== '/' && a.pathname !== '/index.html')) return;
    a.search = '?quelle=' + encodeURIComponent(q) + '&seite=' + encodeURIComponent(location.pathname);
  }
  document.addEventListener('click', mitgeben, true);
  document.addEventListener('auxclick', mitgeben, true);
})();
