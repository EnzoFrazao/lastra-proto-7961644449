/* Páginas internas do site no padrão da home (Serviços, Conteúdos, Sobre) — 2026-12-01.
   Carregar depois de assets/site.js (que continua dono de cabeçalho, rodapé, tema e .reveal). Não carrega o home.js (ele assume #hero, quiz e splash).
   Traz da home só o que as internas precisam: título em palavras com marca-texto, reentrada do hero, contador, régua lateral;
   e dois componentes próprios: stepper dos meses (Serviços) e linha do tempo vertical (Sobre). Respeita prefers-reduced-motion. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: título em palavras (máscara) e marca-texto no trecho de data-mark ---------- */
  const hero = $('[data-hero]');
  if (hero) {
    const h1 = $('h1', hero);
    if (h1) {
      const text = h1.textContent.trim(), words = text.split(/\s+/), mark = (h1.dataset.mark || '').trim().split(/\s+/).filter(Boolean);
      let at = -1;
      if (mark.length) for (let i = 0; i + mark.length <= words.length; i++) { if (words.slice(i, i + mark.length).join(' ') === mark.join(' ')) { at = i; break; } }
      const w = (x, i) => `<span class="hw" aria-hidden="true"><span style="--i:${i}">${x}</span></span>`;
      const all = words.map(w);
      h1.setAttribute('aria-label', text);
      h1.innerHTML = at < 0 ? all.join(' ') : all.slice(0, at).join(' ') + ' <span class="h-mark">' + all.slice(at, at + mark.length).join(' ') + '</span> ' + all.slice(at + mark.length).join(' ');
    }
    const card = $('#hcard');
    if (!reduce && card) {
      hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.setProperty('--px', (x * 8).toFixed(2) + 'deg'); card.style.setProperty('--py', (-y * 6).toFixed(2) + 'deg'); });
      hero.addEventListener('pointerleave', () => { card.style.setProperty('--px', '0deg'); card.style.setProperty('--py', '0deg'); });
    }
    /* a entrada toca de novo quando o hero volta à tela */
    if (!reduce) new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) hero.classList.remove('play');
      else if (!hero.classList.contains('play')) { void hero.offsetWidth; hero.classList.add('play'); }
    }), { threshold: 0 }).observe(hero);
  }

  /* ---------- contadores [data-count]: o texto do HTML é o valor final ("2x", "6m", "5+", "12x") ---------- */
  function parseCount(txt) { const m = txt.match(/^([\d.]+(?:,(\d+))?)(.*)$/); return m ? { n: parseFloat(m[1].replace(/\./g, '').replace(',', '.')), dec: m[2] ? m[2].length : 0, suf: m[3] || '' } : null; }
  const paint = (sp, q) => (sp.n * q).toLocaleString('pt-BR', { minimumFractionDigits: sp.dec, maximumFractionDigits: sp.dec }) + sp.suf;
  $$('[data-count]').forEach(el => {
    const final = el.textContent.trim(), sp = parseCount(final); if (!sp) return;
    el._sp = sp; el.setAttribute('role', 'img'); el.setAttribute('aria-label', final);
    el.innerHTML = `<span class="cu-ghost" aria-hidden="true">${final}</span><span class="cu-live" aria-hidden="true">${reduce ? final : paint(sp, 0)}</span>`;
  });
  function countUp(el, delay) {
    if (reduce || !el._sp) return;
    const live = $('.cu-live', el), sp = el._sp, dur = 1200, tk = el._tk = (el._tk || 0) + 1;
    setTimeout(() => { if (el._tk !== tk) return; const start = performance.now();
      (function step(n) { if (el._tk !== tk) return; const q = easeOut(clamp((n - start) / dur)); live.textContent = paint(sp, q); if (q < 1) requestAnimationFrame(step); })(start);
    }, delay);
  }
  const counts = $$('[data-count]').filter(el => el._sp);
  if (counts.length && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (e.isIntersecting) countUp(el, counts.indexOf(el) % 4 * 120);
      else { el._tk = (el._tk || 0) + 1; $('.cu-live', el).textContent = paint(el._sp, 0); }
    }), { threshold: .4 });
    counts.forEach(el => io.observe(el));
  }

  /* ---------- régua lateral (só a barra de progresso; troca de cor sobre seção verde) ---------- */
  const zoned = $$('[data-zone]');
  if (zoned.length) {
    document.body.insertAdjacentHTML('beforeend', '<aside class="ruler" id="ruler" aria-hidden="true"><span class="ruler-track"><i id="rulerFill"></i></span></aside>');
    const ruler = $('#ruler'), fill = $('#rulerFill');
    const upd = () => {
      const mid = innerHeight * .5; let cur = zoned[0];
      zoned.forEach(s => { if (s.getBoundingClientRect().top <= mid) cur = s; });
      ruler.classList.toggle('on-dark', cur.classList.contains('on-deep'));
      const max = document.documentElement.scrollHeight - innerHeight;
      fill.style.height = (max > 0 ? clamp(scrollY / max) : 0) * 120 + 'px';
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- Conteúdos: "Comece por aqui" sobe e cobre o cabeçalho ----------
     O cabeçalho é sticky (CSS); aqui só medimos quanto dele já foi coberto e passamos em --cp (0 a 1). Sem JS, ou com movimento reduzido, nada muda. */
  (function () {
    const head = $('.cx-head'), sheet = $('.s-comece'), wrap = head && $('.wrap', head);
    if (!wrap || !sheet || reduce) return;
    let tick = false;
    const upd = () => { tick = false; const h = head.getBoundingClientRect(), top = sheet.getBoundingClientRect().top; wrap.style.setProperty('--cp', clamp((h.bottom - top) / h.height).toFixed(3)); };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); upd();
  })();

  /* ---------- stepper dos meses (Serviços) ---------- */
  (function () {
    const root = $('#stp'); if (!root) return;
    const lis = $$('.stp-rail li', root), tabs = lis.map(li => $('.stp-node', li)), pans = $$('.stp-panel', root);
    const prev = $('#stpPrev'), next = $('#stpNext'), play = $('#stpPlay'), pos = $('#stpPos');
    const n = tabs.length, DUR = 7000;
    let cur = 0, el = 0, last = performance.now(), userPaused = reduce, inView = false, hover = false, focusIn = false;
    function set(i, focus) {
      cur = (i + n) % n; el = 0;
      lis.forEach((li, k) => {
        li.classList.toggle('done', k < cur); li.classList.toggle('on', k === cur);
        li.style.removeProperty('--f');
        tabs[k].setAttribute('aria-selected', k === cur); tabs[k].tabIndex = k === cur ? 0 : -1;
        pans[k].classList.toggle('on', k === cur); pans[k].toggleAttribute('hidden', false);
      });
      const rail = lis[0].parentElement;
      if (rail.scrollWidth > rail.clientWidth + 2) { /* telas estreitas: a trilha rola; mantém o passo ativo centralizado */
        const a = lis[cur].getBoundingClientRect(), b = rail.getBoundingClientRect();
        rail.scrollTo({ left: rail.scrollLeft + (a.left - b.left) - (rail.clientWidth - a.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
      if (pos) pos.textContent = `Passo ${cur + 1} de ${n}`;
      if (focus) tabs[cur].focus();
    }
    function setUser(paused) { userPaused = paused; if (play) { play.setAttribute('aria-pressed', String(!paused)); play.setAttribute('aria-label', paused ? 'Retomar o avanço automático' : 'Pausar o avanço automático'); } }
    const can = () => !reduce && !userPaused && inView && !hover && !focusIn && !document.hidden;
    function loop(now) {
      requestAnimationFrame(loop); const dt = Math.min(100, now - last); last = now;
      if (!can()) return;
      el += dt; lis[cur].style.setProperty('--f', clamp(el / DUR).toFixed(3));
      if (el >= DUR) set(cur + 1);
    }
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => { setUser(true); set(i); });
      b.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = i + 1; else if (e.key === 'ArrowLeft') j = i - 1; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); setUser(true); set(clamp(j, 0, n - 1), true); }
      });
    });
    prev && prev.addEventListener('click', () => { setUser(true); set(cur - 1); });
    next && next.addEventListener('click', () => { setUser(true); set(cur + 1); });
    if (play) { if (reduce) play.hidden = true; play.addEventListener('click', () => setUser(!userPaused)); }
    root.addEventListener('pointerenter', () => { hover = true; }); root.addEventListener('pointerleave', () => { hover = false; });
    root.addEventListener('focusin', () => { focusIn = true; }); root.addEventListener('focusout', () => { focusIn = false; });
    new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; }), { threshold: .4 }).observe(root);
    setUser(userPaused); set(0); requestAnimationFrame(loop);
  })();

  /* ---------- linha do tempo vertical (Sobre): a linha cresce com a rolagem e cada marco acende quando é alcançado ---------- */
  (function () {
    const vt = $('.vt'); if (!vt) return;
    const items = $$('.vt-item', vt), real = items.filter(i => !i.classList.contains('tbd')), lastReal = real[real.length - 1];
    const upd = () => {
      const r = vt.getBoundingClientRect(), mid = innerHeight * .55;
      const cap = lastReal ? (lastReal.offsetTop + 16) / vt.offsetHeight : 1;
      const raw = reduce ? cap : (mid - r.top) / r.height;
      vt.style.setProperty('--p', clamp(raw, 0, cap).toFixed(3));
      real.forEach(it => it.classList.toggle('on', reduce || it.getBoundingClientRect().top < mid));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();
})();
