/* Essai embarqué : fenêtre de téléphone, chargée au clic. Les achats renvoient vers les boutons des boutiques. */
(function () {
  var box = document.querySelector('.cx-play'); if (!box) return;
  var src = box.getAttribute('data-src'), lang = document.documentElement.lang === 'fr' ? 'fr' : 'en', last = null;
  var nm = box.getAttribute('data-name') || 'Carrelo';
  var T = lang === 'fr' ? { title: 'Essai gratuit de ' + nm, close: 'Fermer', frame: nm + ', version gratuite' } : { title: nm + ', free trial', close: 'Close', frame: nm + ', free version' };
  function open(from) {
    last = from || document.activeElement;
    box.innerHTML = '<div class="cx-play-bar"><b>' + T.title + '</b><button type="button" class="cx-play-x" aria-label="' + T.close + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="cx-play-ph"><iframe title="' + T.frame + '" src="' + src + '" allow="" referrerpolicy="no-referrer"></iframe></div>';
    box.hidden = false; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T.title);
    document.documentElement.classList.add('cx-noscroll');
    box.querySelector('.cx-play-x').addEventListener('click', close); box.querySelector('.cx-play-x').focus();
    fit();
  }
  /* petit téléphone : la fenêtre est plus basse que ce que l'appli prévoit (elle masque alors légendes et réserve). On lui donne une hauteur de 690 px et on réduit l'ensemble pour qu'il tienne. */
  function fit() {
    var ph = box.querySelector('.cx-play-ph'), f = ph && ph.querySelector('iframe'); if (!f) return;
    f.style.cssText = '';
    if (!window.matchMedia('(max-width:520px)').matches) return;
    var H = ph.clientHeight, W = ph.clientWidth, MIN = 690;
    if (H >= MIN || H < 300) return;
    var k = H / MIN;
    f.style.cssText = 'width:' + Math.ceil(W / k) + 'px;height:' + MIN + 'px;transform:scale(' + k + ');transform-origin:0 0';
    ph.style.overflow = 'hidden';
  }
  window.addEventListener('resize', function () { if (!box.hidden) fit(); });
  function close(go) {
    box.hidden = true; box.innerHTML = ''; document.documentElement.classList.remove('cx-noscroll');
    if (go === true) { var t = document.getElementById('cx-buy') || document.getElementById('sbx-plus'); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); var a = t.querySelector('a.badge'); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 500); } }
    else if (last && last.focus) last.focus();
  }
  document.querySelectorAll('[data-play]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  if (/[?&]play=1\b/.test(location.search) && box.hidden) { var pb = document.querySelector('[data-play]'); open(pb); }
  window.addEventListener('message', function (e) { if (e.data && e.data.maewou === 'buy' && !box.hidden) close(true); });
})();
