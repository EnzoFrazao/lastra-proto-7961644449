/* Tela de carregamento. Precisa de: assets/splash.css no <head>, o script de flag no <head>, <div id="splash" aria-hidden="true"></div>
   logo do corpo da página e este arquivo DEPOIS de assets/logo.js. Flag no <head> (liga só se for a primeira vez na sessão, sem movimento reduzido):
   <script>try{var q=location.search;if(/[?&]splash=1/.test(q)||(!/[?&]splash=0/.test(q)&&!sessionStorage.getItem('lastra-splash')&&!matchMedia('(prefers-reduced-motion: reduce)').matches))document.documentElement.classList.add('splash-on')}catch(e){}</script>
   Termina em 1,8 s (ou quando a página terminar de carregar, o que vier depois), com fade de 0,4 s. Clique ou tecla pula. Dispara o evento 'splash:done'. */
(function () {
  const root = document.documentElement, el = document.getElementById('splash'), L = window.LASTRA_LOGO;
  if (!el) return;
  if (!root.classList.contains('splash-on') || !L) { el.remove(); return; }
  try { sessionStorage.setItem('lastra-splash', '1'); } catch (e) {}
  el.innerHTML = `<svg class="sp-logo" viewBox="0 0 917.4 200" fill="currentColor" role="img" aria-label="Lastra"><g class="sp-g"><path class="sp-p sp-p1" d="${L.p1}"/><path class="sp-p sp-p2" d="${L.p2}"/><path class="sp-p sp-p3" d="${L.p3}"/><path class="sp-w" d="${L.word}"/></g></svg>`;
  let ended = false, minDone = false, loaded = document.readyState === 'complete';
  function finish() {
    if (ended) return; ended = true;
    el.classList.add('out');
    dispatchEvent(new Event('splash:done'));
    setTimeout(() => { root.classList.remove('splash-on'); el.remove(); }, 450);
  }
  const check = () => { if (minDone && loaded) finish(); };
  setTimeout(() => { minDone = true; check(); }, 1800);
  if (!loaded) addEventListener('load', () => { loaded = true; check(); });
  setTimeout(finish, 6000);                       // trava de segurança
  el.addEventListener('click', finish);
  addEventListener('keydown', finish, { once: true });
})();
