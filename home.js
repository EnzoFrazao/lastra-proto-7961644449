/* Home (S01) — comportamento do protótipo: hero com motion, trilho de camadas, alternador de tema (véu horizontal),
   contadores e mini-enquadramento. Sem dependências. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIn = t => t * t * t;
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = n => n.toFixed(1);

  /* ---------- hero novo: título em palavras (máscara) com marca-texto em "de repente."; cartão 3D inclina de leve com o mouse ---------- */
  const hero = $('#hero'), h1 = $('#h1'), hcard = $('#hcard');
  const words = h1.textContent.trim().split(/\s+/), nw = words.length;
  const wh = words.map((w, i) => `<span class="hw" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`);
  h1.setAttribute('aria-label', h1.textContent.trim());
  h1.innerHTML = wh.slice(0, nw - 2).join(' ') + ' <span class="h-mark">' + wh.slice(nw - 2).join(' ') + '</span>';
  if (!reduce) {
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; hcard.style.setProperty('--px', (x * 12).toFixed(2) + 'deg'); hcard.style.setProperty('--py', (-y * 8).toFixed(2) + 'deg'); });
    hero.addEventListener('pointerleave', () => { hcard.style.setProperty('--px', '0deg'); hcard.style.setProperty('--py', '0deg'); });
  }


  /* cabeçalho compacto ao rolar (Figma: 146 px no topo) */
  (function () { const hd = document.querySelector('.site-header'); if (!hd) return; const f = () => hd.classList.toggle('compact', scrollY > 24); addEventListener('scroll', f, { passive: true }); f(); })();
  /* ---------- reveal + contadores ---------- */
  /* Contadores [data-count]: o texto do HTML é o valor final ("26/05/26", "546 mil", "2,65 mi", "90 dias").
     O valor final fica reservado (.cu-ghost) para o layout não pular e o animado (.cu-live) conta do zero ao aparecer. */
  function parseCount(txt) {
    let m = txt.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
    if (m) return { date: [+m[1], +m[2], +m[3]] };
    m = txt.match(/^([\d.]+(?:,(\d+))?)(\s+.+)?$/);
    return m ? { n: parseFloat(m[1].replace(/\./g, '').replace(',', '.')), dec: m[2] ? m[2].length : 0, suf: m[3] || '' } : null;
  }
  function paintCount(sp, q) {
    if (sp.date) return sp.date.map(v => String(Math.round(v * q)).padStart(2, '0')).join('/');
    return (sp.n * q).toLocaleString('pt-BR', { minimumFractionDigits: sp.dec, maximumFractionDigits: sp.dec }) + sp.suf;
  }
  $$('[data-count]').forEach(el => {
    const final = el.textContent.trim(), sp = parseCount(final); if (!sp) return;
    el._sp = sp; el.setAttribute('role', 'img'); el.setAttribute('aria-label', final);
    el.innerHTML = `<span class="cu-ghost" aria-hidden="true">${final}</span><span class="cu-live" aria-hidden="true">${reduce ? final : paintCount(sp, 0)}</span>`;
  });
  function countUp(el, delay = 0) {
    if (reduce || !el._sp) return;
    const live = $('.cu-live', el), sp = el._sp, dur = 1200, tk = el._tk = (el._tk || 0) + 1;
    setTimeout(() => { if (el._tk !== tk) return; const start = performance.now();
      (function step(n) { if (el._tk !== tk) return; const q = easeOut(clamp((n - start) / dur)); live.textContent = paintCount(sp, q); if (q < 1) requestAnimationFrame(step); })(start);
    }, delay);
  }
  function resetCount(el) { if (!el._sp) return; el._tk = (el._tk || 0) + 1; $('.cu-live', el).textContent = paintCount(el._sp, 0); }
  /* Animações que se repetem (2026-11-30, pedido do Enzo): entrar na tela dispara, sair por completo rearma.
     Dois observadores: um dispara com 15% visível, o outro só rearma quando o bloco saiu inteiro (o reset fica fora da vista). */
  const ioIn = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.classList.contains('in')) return; e.target.classList.add('in');
    $$('[data-count]', e.target).forEach((c, i) => countUp(c, i * 120));
  }), { threshold: .15 });
  const ioOut = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) return; e.target.classList.remove('in');
    $$('[data-count]', e.target).forEach(resetCount);
  }), { threshold: 0 });
  $$('.reveal').forEach(el => { if (reduce) el.classList.add('in'); else { ioIn.observe(el); ioOut.observe(el); } });

  /* hero: a entrada (título, cartão, gráfico) toca de novo quando a hero volta à tela */
  if (!reduce) new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) hero.classList.remove('play');
    else if (!hero.classList.contains('play')) { void hero.offsetWidth; hero.classList.add('play'); }
  }), { threshold: 0 }).observe(hero);
  // a tela de carregamento cobre a hero: a entrada toca de novo quando ela começa a sumir
  addEventListener('splash:done', () => { if (reduce) return; hero.classList.remove('play'); void hero.offsetWidth; hero.classList.add('play'); });

  /* ---------- #como: painel de vídeo SIMULADO. Um relógio (t, em segundos) guia a cena, a barra e a marcação do capítulo.
     Quando existir o vídeo real: trocar .vscreen por <video>, alimentar t com timeupdate e manter data-t0/data-t1 nos <li>. ---------- */
  (function () {
    const vid = $('#vid'); if (!vid) return;
    const screen = $('#vscreen'), scenes = $$('.scene', screen), chs = $$('#chapters li'), play = $('#vPlay'), fill = $('#vBar'), time = $('#vTime');
    const T = 30, END = 31; let t = 0, playing = false, last = 0, raf = 0, cur = 0, userPaused = reduce, inView = false;
    function render() {
      let i = chs.findIndex(li => t >= +li.dataset.t0 && t < +li.dataset.t1); if (i < 0) i = chs.length - 1;
      if (i !== cur) {
        cur = i;
        scenes.forEach((s, k) => s.classList.toggle('on', k === i));
        chs.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); k === i ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
      }
      chs.forEach((li, k) => li.style.setProperty('--p', (k < i ? 100 : k === i ? seg(t, +li.dataset.t0, +li.dataset.t1) * 100 : 0).toFixed(1) + '%'));
      fill.style.width = (clamp(t / T) * 100).toFixed(1) + '%';
      time.textContent = '0:' + String(Math.min(T, Math.floor(t))).padStart(2, '0') + ' / 0:30';
    }
    function tick(now) {
      if (!playing) return;
      t += Math.min(.1, (now - last) / 1000); last = now;
      if (t >= END) { t = 0; cur = -1; }
      render(); raf = requestAnimationFrame(tick);
    }
    function setPlaying(v) {
      playing = v; screen.classList.toggle('paused', !v);
      play.setAttribute('aria-pressed', v); play.setAttribute('aria-label', v ? 'Pausar a demonstração' : 'Reproduzir a demonstração');
      cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    // marcações clicáveis: vão ao começo do trecho e tocam (Enter e espaço no botão também disparam o click)
    chs.forEach(li => li.querySelector('.ch-btn').addEventListener('click', () => {
      t = +li.dataset.t0; cur = -1; scenes.forEach(s => s.classList.remove('on')); void screen.offsetWidth; render();
      userPaused = false; setPlaying(true);
    }));
    play.addEventListener('click', () => { userPaused = playing; setPlaying(!playing); });
    // ao voltar à tela depois de ter saído por completo, a demonstração recomeça do início
    new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && t > 0) { t = 0; cur = -1; render(); } }), { threshold: 0 }).observe(vid);
    new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; if (!userPaused) setPlaying(inView); }), { threshold: .5 }).observe(vid);
    document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); else if (!userPaused && inView) setPlaying(true); });
    setPlaying(false); render();
  })();

  /* ---------- abas Medir · Agir · Provar (padrão WAI-ARIA: setas, Home e End) ---------- */
  (function () {
    const tabs = $$('#tabs [role="tab"]'), pans = $$('#tabs [role="tabpanel"]'); if (!tabs.length) return;
    function sel(i, focus) {
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('on', k === i); pans[k].classList.toggle('on', k === i); });
      if (focus) tabs[i].focus();
    }
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => sel(i));
      b.addEventListener('keydown', e => {
        const n = tabs.length; let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % n; else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); sel(j, true); }
      });
    });
  })();

  /* ---------- trilho de camadas (M13) ---------- */
  // só a barra de progresso (o nome da camada foi retirado a pedido do Enzo, 2026-11-30); data-zone segue servindo para o contraste claro/escuro
  const ruler = $('#ruler'), rulerFill = $('#rulerFill');
  const zoned = $$('[data-zone]');
  function updateRuler() {
    const mid = innerHeight * .5; let cur = zoned[0];
    zoned.forEach(s => { if (s.getBoundingClientRect().top <= mid) cur = s; });
    ruler.classList.toggle('on-dark', cur.classList.contains('on-deep'));
    const max = document.documentElement.scrollHeight - innerHeight;
    rulerFill.style.height = (max > 0 ? clamp(scrollY / max) : 0) * 120 + 'px';
  }
  addEventListener('scroll', updateRuler, { passive: true }); updateRuler();

  /* ---------- mini-enquadramento (S07/S08, exemplo do fluxo) ---------- */
  const Q = [
    /* 2026-11-30: perguntas revisadas com base na NR-1 (item 1.8.4: só ME/EPP, grau 1–2, sem agente físico/químico/biológico, escapa do PGR completo) e na CIPA por porte.
       "Outros" nunca bloqueia: segue o fluxo e o resultado diz que a Lastra estima. Índices usados em result(): ans[0] vínculo, ans[1] porte, ans[2] atividade, ans[3] ME/EPP. */
    { e: 'Pergunta 1 · Vínculo', q: 'A empresa tem pelo menos um empregado com carteira assinada (CLT)?', src: 'Fonte: NR-1, item 1.5 · MTE',
      o: [['Sim, tenho empregados CLT', 'Pelo menos uma pessoa registrada'], ['Não, sou MEI sem empregados', 'Só o titular trabalha na empresa'], ['Outros']] },
    { e: 'Pergunta 2 · Porte', q: 'Quantos empregados a empresa tem?', src: 'Fonte: NR-5 (CIPA) e NR-1 (MTE) · conferir redação', o: [['Até 9'], ['10 a 19'], ['20 a 49'], ['50 a 99'], ['100 ou mais']] },
    { e: 'Pergunta 3 · Atividade', q: 'Qual é a atividade principal?', src: 'Fonte: NR-4 e NR-1, item 1.8.4 (MTE) · conferir redação',
      o: [['Comércio ou serviços de escritório', 'Sem contato com ruído, produtos químicos ou material biológico'], ['Saúde, alimentação, construção ou indústria', 'Há contato com esses agentes'], ['Outros']] },
    { e: 'Pergunta 4 · Porte legal', q: 'A empresa é ME ou EPP (pequeno porte)?', src: 'Fonte: NR-1, item 1.8.4 (MTE) · conferir redação', o: [['Sim'], ['Não, é média ou grande'], ['Outros']] }
  ];
  const ans = []; let step = 0, sel = -1;
  const dQ = $('#dQ'), dOpts = $('#dOpts'), dStep = $('#dStep'), dBack = $('#dBack'), dNext = $('#dNext'), dNum = $('#dNum'), dSrc = $('#dSrc'), bars = $$('.diag-progress i'), diag = $('#diag');
  const radio = '<img src="assets/figma/q-radio-on.svg" alt="">';
  function paintSel() {
    $$('.qo', dOpts).forEach((b, i) => { b.classList.toggle('sel', i === sel); b.setAttribute('aria-pressed', i === sel); $('.qr', b).innerHTML = i === sel ? radio : ''; });
    dNext.setAttribute('aria-disabled', sel < 0);
  }
  function renderQ() {
    const cur = Q[step]; sel = ans[step] == null ? -1 : ans[step];
    diag.classList.remove('is-res');
    bars.forEach((b, i) => b.classList.toggle('on', i <= step));
    dNum.textContent = '0' + (step + 1); dStep.textContent = cur.e; dQ.textContent = cur.q; dSrc.textContent = cur.src; dBack.hidden = step === 0;
    dOpts.innerHTML = '';
    cur.o.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'qo';
      b.innerHTML = `<span class="qk">${'ABCDE'[i]}</span><span class="qt"><b>${o[0]}</b>${o[1] ? `<span>${o[1]}</span>` : ''}</span><span class="qr"></span>`;
      b.onclick = () => { sel = i; ans[step] = i; paintSel(); };
      dOpts.appendChild(b);
    });
    paintSel();
  }
  function next() {
    if (sel < 0) { dNext.classList.remove('nudge'); void dNext.offsetWidth; dNext.classList.add('nudge'); return; }
    step++; if (ans[0] === 1 || step >= Q.length) result(); else renderQ();
  }
  function result() {
    bars.forEach(b => b.classList.add('on')); diag.classList.add('is-res');
    dStep.textContent = 'Enquadramento estimado · exemplo do fluxo'; dNum.textContent = '04'; dSrc.textContent = 'Fonte: NR-1 (MTE) · conferir redação';
    if (ans[0] === 1) {
      dQ.textContent = 'MEI sem empregados não precisa elaborar o PGR.';
      dOpts.innerHTML = `<div class="qz-res"><p>A dispensa é só do PGR: as demais regras que valem para o MEI continuam. Se contratar, o caminho muda. Se há trabalho sem registro, vale conversar.</p><div class="qz-rbtns"><button class="qz-btn ghost" type="button" id="dRe">Refazer</button></div></div>`;
    } else {
      const conf = ans[0] === 2;   // "Outros" no vínculo: não dá para afirmar que a NR-1 vale
      const me = ans[3], at = ans[2];
      const pgr = me === 1 || at === 1;   // média/grande ou com contato com agentes: PGR completo
      const aep = me === 0 && at === 0;   // ME/EPP sem exposição, atividade de baixo risco: AEP/DIR
      const via = pgr ? 'PGR completo' : aep ? 'AEP / DIR (grau de risco estimado 1–2)' : 'a Lastra estima o caminho (PGR ou AEP/DIR) com os dados da empresa';
      const cipa = ans[1] >= 2 ? '<p>Com 20 ou mais empregados, a CIPA e a Lei 14.457/2022 (regras de conduta, canal de denúncia) entram na conta.</p>' : ans[1] === 0 ? '<p>Com até 9 empregados, a equipe é ouvida em conversa e observação, sem pesquisa, para ninguém ser identificado.</p>' : '';
      dQ.textContent = conf ? 'Falta confirmar se a NR-1 vale para a sua empresa.' : 'A NR-1 vale para a sua empresa desde 26/05/2026.';
      dOpts.innerHTML = `<div class="qz-res">${conf ? '<p>Ela vale para quem tem pelo menos um empregado com carteira assinada (CLT).</p>' : `<span class="qz-tag">${pgr || aep ? 'Caminho provável: ' + via : 'Caminho a confirmar: PGR ou AEP'}</span>`}<p>O STF suspendeu as multas sobre riscos psicossociais por enquanto; a obrigação continua. Atualizado em 15/12/2026.</p>${cipa}<p class="cap">Enquadramento estimado: o responsável técnico confirma com os dados da empresa.</p><form class="qz-lead" id="dLead"><b>Quer que a Lastra confirme o seu caminho?</b><label>Seu nome<input type="text" autocomplete="name" required></label><label>WhatsApp ou e-mail<input type="text" placeholder="(98) 9 0000-0000" required></label><p class="cap">Suas respostas vão junto. Usamos o contato só para falar deste enquadramento. <a href="legais.html#privacidade">Privacidade</a></p><div class="qz-rbtns"><button class="qz-btn" type="submit">Quero a confirmação</button><button class="qz-btn ghost" type="button" id="dRe">Refazer</button></div></form></div>`;
      /* só visual: troca o formulário pelo aviso de recebido, nada é enviado */
      $('#dLead').onsubmit = e => { e.preventDefault(); $('#dLead').innerHTML = '<b role="status">Recebemos seu contato.</b><p>A Lastra vai falar com você para confirmar o caminho.</p><p class="cap">Protótipo: nada foi enviado.</p><div class="qz-rbtns"><button class="qz-btn ghost" type="button" id="dRe">Refazer</button></div>'; $('#dRe').onclick = refazer; };
    }
    $('#dRe').onclick = refazer;
  }
  function refazer() { step = 0; ans.length = 0; renderQ(); }
  dNext.onclick = next;
  dBack.onclick = () => { step = Math.max(0, step - 1); renderQ(); };
  renderQ();
  /* atalho do formulário ao lado: já responde "vínculo" e "porte" e leva ao cartão */
  const faixa = $('#faixa'), faixaGo = $('#faixaGo');
  if (faixa && faixaGo) faixaGo.onclick = () => {
    if (faixa.value !== '') { ans.length = 0; ans[0] = 0; ans[1] = +faixa.value; step = 2; renderQ(); }
    diag.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  };

  /* ---------- gancho de revisão: ?ir=#secao (rola até lá ao abrir; ?tema=dark força o tema) ---------- */
  const qs = new URLSearchParams(location.search);
  if (qs.get('tema')) root0().setAttribute('data-theme', qs.get('tema'));
  function root0() { return document.documentElement; }
  setTimeout(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    if (qs.get('ir')) { const el = $(qs.get('ir')); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); }
  }, 400);

  /* ---------- alternador de tema (M3): véu que desce; a cor vem do token --bg-page do tema de destino ---------- */
  const root = document.documentElement;
  function applyTheme(t) { root.setAttribute('data-theme', t); try { localStorage.setItem('lastra-tema', t); } catch (e) {} }
  function pageBg(theme) { const p = document.createElement('div'); p.setAttribute('data-theme', theme); p.style.cssText = 'position:absolute;visibility:hidden;background:var(--bg-page)'; document.body.appendChild(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; }
  $('#themeToggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (reduce) { applyTheme(next); return; }
    const veil = document.createElement('div'); veil.className = 'veil'; veil.style.background = pageBg(next);
    document.body.appendChild(veil); veil.classList.add('drop');
    veil.addEventListener('animationend', () => { applyTheme(next); veil.classList.remove('drop'); veil.classList.add('lift'); veil.addEventListener('animationend', () => veil.remove(), { once: true }); }, { once: true });
  });
})();
