/* Casca compartilhada do portal do cliente e do painel interno.
   <body data-shell="portal|interno" data-page="id" data-crumb="Texto" [data-nav="id-do-menu"]>
   Injeta menu lateral, topo (sino, menu do usuário, botão do menu no celular) e comportamentos: abas, gaveta, toast, segmentos. */
(function () {
  const B = document.body, shell = B.dataset.shell || 'portal', page = B.dataset.nav || B.dataset.page, crumb = B.dataset.crumb || '';
  const I = ic;

  /* ---------- menus (o menu do portal tem 6 itens desde 2026-12-02: sem Mensagens, D-27; mudar aqui muda em todas as telas) ---------- */
  /* portal do cliente (2026-12-16): papel e empresa. Só no protótipo, vêm de ?papel= e ?empresa= ou das chaves no fim do menu (localStorage
     'lastra-papel' e 'lastra-empresa'); o mapa (index.html) volta para a sócia da Padaria.
     Página: <body data-papeis="socia rh"> → quem não está na lista vê "sem acesso".  Trecho: data-papel="socia". */
  const PAPEIS = { socia: 'Sócio ou sócia', rh: 'Gestor / RH', contador: 'Contador' };
  const EMPRESAS = {
    padaria: { nome: 'Padaria Sol Nascente', op: 'Padaria · PGR', socio: 'à sócia-administradora', pend: '3', gente: {
      socia: ['MC', 'Marina Costa', 'marina@padariasolnascente.example', 'Sócia-administradora'], rh: ['CS', 'Carlos Sousa', 'carlos@padariasolnascente.example', 'Gestor / RH'], contador: ['JA', 'Júlia Almeida', 'contabilidade@example.com', 'Contadora · só leitura'] } },
    mercadinho: { nome: 'Mercadinho Bom Preço', op: 'Mercadinho · AEP', socio: 'ao sócio-administrador', pend: '2', gente: {
      socia: ['PM', 'Paulo Mendes', 'paulo@mercadinhobompreco.example', 'Sócio-administrador'], rh: ['RN', 'Rita Nunes', 'rita@mercadinhobompreco.example', 'Gestora / RH'], contador: ['DR', 'Davi Rocha', 'davi.contabil@example.com', 'Contador · só leitura'] } }
  };
  const guarda = (nome, lista, padrao) => { let v = padrao; try { const q = new URLSearchParams(location.search).get(nome); if (q && lista[q]) localStorage.setItem('lastra-' + nome, q); const s = localStorage.getItem('lastra-' + nome); if (s && lista[s]) v = s; } catch (e) {} return v; };
  let papel = 'socia', empresa = 'padaria', fase = 'm1';
  if (shell === 'portal') {
    papel = guarda('papel', PAPEIS, 'socia'); empresa = guarda('empresa', EMPRESAS, 'padaria'); fase = guarda('fase', { m1: 1, m3: 1 }, 'm1');
    const E = EMPRESAS[empresa], [sigla, nome, email, cargo] = E.gente[papel], mm = document.querySelector('main');
    window.PORTAL = { papel, empresa, fase, nome, primeiro: nome.split(' ')[0] };
    B.dataset.papelAtual = papel;
    const pode = !B.dataset.papeis || B.dataset.papeis.split(/\s+/).includes(papel), M2 = window.EMPRESA_MERCADINHO;
    /* o conteúdo da Padaria fica na página, escondido por main.troca: assim os scripts dela não quebram */
    const troca = html => { mm.classList.add('troca'); mm.insertAdjacentHTML('beforeend', `<div class="emp-on">${html}</div>`); };
    if (mm && !pode) troca(`<div class="card empty">${I('lock')}<b>O seu acesso não inclui esta área</b><span class="small">${papel === 'contador' ? 'O contador vê só contrato e termo de dados, enquadramento, PGR ou AEP e comunicado.' : 'Contrato, pagamento e renovação ficam com quem assina pela empresa.'} Se precisar, peça ${E.socio}.</span><a class="btn btn-primary" href="${papel === 'contador' ? 'portal-documentos.html' : 'portal-dashboard.html'}">${papel === 'contador' ? 'Ver documentos' : 'Ir para a visão geral'}</a></div>`);
    else if (mm && empresa === 'mercadinho' && M2) { const h = M2.tela(B.dataset.tela || page, fase); if (h) { troca(h); B.insertAdjacentHTML('beforeend', M2.gavetas(B.dataset.tela || page)); } }
    document.querySelectorAll('[data-papel]').forEach(el => { if (!el.dataset.papel.split(/\s+/).includes(papel)) { el.hidden = true; el.setAttribute('data-off', ''); } });
    const eu = { sigla, nome, email, cargo, primeiro: nome.split(' ')[0], cargoEmpresa: cargo + ' · ' + E.nome };
    document.querySelectorAll('[data-eu]').forEach(el => { const v = eu[el.dataset.eu]; if (el.tagName === 'INPUT') el.value = v; else el.textContent = v; });
  }
  const PORTAL = [[null, [
    ['home', 'Visão geral', 'home', 'portal-dashboard.html'],
    ['programa', 'Meu programa', 'flag', 'portal-programa.html'],
    ['pendencias', 'Pendências', 'todo', 'portal-pendencias.html', empresa === 'mercadinho' && fase === 'm3' ? '4' : EMPRESAS[empresa].pend],
    ['resultados', 'Pesquisa e resultados', 'chart', 'portal-resultados.html'],
    ['plano', 'Plano de ação', 'list', 'portal-plano.html'],
    ['documentos', papel === 'contador' ? 'Documentos' : 'Documentos e dossiê', 'file', 'portal-documentos.html']
  ].filter(x => papel !== 'contador' || ['home', 'documentos'].includes(x[0]))]];
  /* ---------- painel interno: um perfil por papel (2026-12-07, pedido do Enzo) ----------
     Cada perfil tem menu, tela inicial e permissões próprios. No protótipo o perfil vem de ?perfil=… ou da escolha
     guardada em localStorage ('lastra-perfil'); a chave "Ver como" no rodapé do menu troca de perfil.
     Página:   <body data-perfis="admin operacao …">  → quem não está na lista vê "sem acesso".
     Trecho:   <… data-so="admin rt">                  → só esses perfis veem o trecho (some para os demais). */
  const IT = {
    carteira: ['carteira', 'Visão geral', 'home', 'interno-carteira.html'],
    meu: ['meu', 'Meu trabalho', 'todo', 'interno-meu-trabalho.html'],
    clientes: ['clientes', 'Clientes', 'building', 'interno-clientes.html'],
    leads: ['leads', 'Leads', 'target', 'interno-leads.html', '4'],
    propostas: ['propostas', 'Propostas', 'send', 'interno-propostas.html', '3'],
    ciclo: ['ciclo', 'Gestão do ciclo', 'refresh', 'interno-ciclo.html'],
    acompanhamento: ['acompanhamento', 'Provas, pendências e pedidos', 'todo', 'interno-acompanhamento.html', '8'],
    escuta: ['escuta', 'Escuta e devolutiva', 'group', 'interno-escuta.html'],
    pesquisa: ['pesquisa', 'Pesquisa e análise', 'chart', 'interno-pesquisa.html'],
    relatorio: ['relatorio', 'Relatório psicossocial', 'pen', 'interno-relatorio.html', '1'],
    inventario: ['inventario', 'Inventário e plano de ação', 'list', 'interno-inventario.html'],
    juridico: ['juridico', 'Jurídico', 'book', 'interno-juridico.html', '3'],
    revisao: ['revisao', 'Revisão e assinatura', 'sig', 'interno-revisao.html', '5'],
    documentos: ['documentos', 'Documentos', 'file', 'interno-documentos.html'],
    financeiro: ['cobranca', 'Financeiro', 'card', 'interno-cobranca.html'],
    parceiros: ['parceiros', 'Banca e parceiros', 'users', 'interno-parceiros.html'],
    usuarios: ['usuarios', 'Usuários e perfis', 'lock', 'interno-usuarios.html'],
    auditoria: ['auditoria', 'Auditoria', 'shield', 'interno-auditoria.html'],
    config: ['config', 'Modelos e regras', 'gear', 'interno-config.html']
  };
  const g = (label, ids) => [label, ids.map(k => IT[k])];
  const PERFIS = {
    admin: { nome: 'Administração', user: ['SA', 'Sócio administrador', 'Administração · Lastra'], home: 'interno-carteira.html',
      groups: [g('Carteira', ['carteira', 'clientes', 'leads', 'propostas']), g('Operação', ['ciclo', 'acompanhamento', 'escuta', 'pesquisa', 'inventario', 'revisao', 'documentos']), g('Gestão', ['financeiro', 'juridico', 'parceiros', 'usuarios', 'auditoria', 'config'])] },
    operacao: { nome: 'Operação', user: ['AR', 'Ana Ribeiro', 'Operação · Lastra'], home: 'interno-carteira.html',
      groups: [g('Carteira', ['carteira', 'clientes']), g('Operação', ['ciclo', 'acompanhamento', 'escuta', 'pesquisa', 'inventario', 'revisao', 'documentos']), g('Gestão', ['parceiros', 'config'])] },
    comercial: { nome: 'Comercial', user: ['BL', 'Bruno Lima', 'Comercial · Lastra'], home: 'interno-leads.html',
      groups: [g('Vendas', ['leads', 'propostas', 'clientes']), g('Gestão', ['financeiro'])] },
    rt: { nome: 'Responsável técnico', user: ['R1', 'RT 1', 'Responsável técnico de SST'], home: 'interno-meu-trabalho.html',
      groups: [g('Meu trabalho', ['meu']), g('Técnico', ['pesquisa', 'inventario', 'ciclo', 'acompanhamento', 'escuta', 'revisao', 'documentos'])] },
    psicologo: { nome: 'Psicólogo', user: ['P2', 'Psicólogo 2', 'Psicólogo · CRP-22/MA'], home: 'interno-meu-trabalho.html',
      groups: [g('Meu trabalho', ['meu']), g('Técnico', ['pesquisa', 'relatorio', 'ciclo', 'escuta', 'revisao'])] },
    advogado: { nome: 'Advogado', user: ['AD', 'Advogado da Lastra', 'Jurídico · OAB/MA'], home: 'interno-meu-trabalho.html',
      groups: [g('Meu trabalho', ['meu', 'clientes']), g('Jurídico', ['juridico', 'revisao', 'documentos'])] }
  };
  let perfil = 'operacao';
  if (shell === 'interno') {
    try { const q = new URLSearchParams(location.search).get('perfil'); if (q && PERFIS[q]) localStorage.setItem('lastra-perfil', q); const s = localStorage.getItem('lastra-perfil'); if (s && PERFIS[s]) perfil = s; } catch (e) {}
    B.dataset.perfil = perfil;
    IT.revisao[4] = ({ rt: '2', psicologo: '2', advogado: '2' })[perfil] || '5';   // cada perfil vê o tamanho da própria fila
    if (perfil === 'rt') IT.acompanhamento[4] = '3';   // o RT só vê as provas
    /* trechos por perfil e página sem acesso */
    document.querySelectorAll('[data-so]').forEach(el => { if (!el.dataset.so.split(/\s+/).includes(perfil)) { el.hidden = true; el.setAttribute('data-off', ''); } });
    const allow = B.dataset.perfis;
    if (allow && !allow.split(/\s+/).includes(perfil)) {
      const mm = document.querySelector('main');
      if (mm) mm.innerHTML = `<div class="card empty" style="margin-top:24px">${I('lock')}<b>Esta área não faz parte do perfil ${PERFIS[perfil].nome}</b><span class="small">Cada perfil vê só o que precisa para o seu trabalho. O acesso fica registrado na auditoria.</span><a class="btn btn-primary" href="${PERFIS[perfil].home}">Ir para o meu início</a></div>`;
    }
  }
  const P0 = PERFIS[perfil];
  const C = shell === 'interno' ? {
    groups: P0.groups, home: P0.home, prefix: 'Painel interno · ' + P0.nome, chip: 'Dados de exemplo — clientes fictícios',
    user: P0.user, search: 'Buscar cliente ou CNPJ',
    notes: ({
      rt: [['Inventário v0.3 com comentário do psicólogo', 'Padaria Sol Nascente · hoje, 09:12', 0, 'interno-revisao.html?doc=inv'], ['Enquadramento aguardando sua assinatura', 'Mercadinho Bom Preço · hoje', 0, 'interno-revisao.html?doc=enq'], ['Visita de observação em 18/11, 9h', 'Oficina Rota 135', 1, 'interno-escuta.html']],
      psicologo: [['Coleta encerra em 15 dias', 'Padaria Sol Nascente · 30/11', 0, 'interno-pesquisa.html'], ['Relatório pronto para assinar', 'Clínica Vida Plena · hoje', 0, 'interno-revisao.html?doc=rel'], ['Devolutiva marcada', 'Clínica Vida Plena · 10/12', 1, 'interno-escuta.html#devolutiva']],
      advogado: [['DPA aguardando revisão', 'Mercadinho Bom Preço · hoje', 0, 'interno-juridico.html'], ['Dossiê pronto para revisão como prova', 'Escola Pequeno Mundo · ontem', 0, 'interno-juridico.html#dossie'], ['Modelo de contrato v1.3 publicado', '01/11', 1, 'interno-juridico.html#modelos']],
      comercial: [['Proposta visualizada pelo cliente', 'Ótica Central · hoje', 0, 'interno-propostas.html'], ['Lead pediu retorno', 'Ateliê Maré Alta · hoje', 0, 'interno-leads.html'], ['Renovação em 20 dias', 'Studio Aurora', 1, 'interno-propostas.html?abrir=renovacao']]
    })[perfil] || [['3 provas aguardando validação', 'Plano de ação · 2 clientes', 0, 'interno-acompanhamento.html'], ['Pedido do cliente: mais 7 dias de coleta', 'Pousada Beira-Mar · hoje', 0, 'interno-acompanhamento.html#pedidos'], ['Inventário aguardando revisão do RT', 'Padaria Sol Nascente · hoje, 09:12', 1, 'interno-revisao.html?doc=inv']],
    menu: [...(perfil === 'admin' ? [['users', 'Usuários e perfis', 'interno-usuarios.html']] : []), ['out', 'Sair', 'interno-login.html']]
  } : {
    groups: PORTAL, home: 'portal-dashboard.html', prefix: 'Portal', chip: 'Dados de exemplo — empresa fictícia',
    user: [EMPRESAS[empresa].gente[papel][0], EMPRESAS[empresa].gente[papel][1], EMPRESAS[empresa].nome], search: 'Buscar documento ou etapa',
    notes: empresa === 'mercadinho' ? (papel === 'contador' ? (fase === 'm3' ? [['AEP assinada', '19/01'], ['Comunicado assinado', '04/12', 1]] : [['Contrato assinado', '03/11', 1]]) : fase === 'm3' ? [['Nova pendência: declaração digital (DIR)', '20/01 · prazo 29/01'], ['AEP assinada pelo responsável técnico', '19/01', 1]] : [['Prazo vencido: responder o levantamento', 'Hoje · o prazo era 14/11'], ['Visita para conferir o local concluída', '12/11', 1]])
      : papel === 'contador' ? [['Comunicado aos trabalhadores assinado', '06/11'], ['Enquadramento assinado', '30/10', 1]] : [['Inventário enviado para revisão', 'Hoje, 09:12'], ['Nova pendência: lembrete final da pesquisa', 'Ontem, 16:40 · prazo 20/11'], ['Pesquisa atingiu 62% de adesão', '13/11', 1]],
    menu: [...(papel === 'contador' ? [] : [['building', 'Minha empresa e usuários', 'portal-empresa.html']]), ['lock', 'Conta e privacidade', 'portal-conta.html'], ['bell', 'Notificações', 'portal-notificacoes.html'], ['help', 'Ajuda', 'portal-ajuda.html'], ['out', 'Sair', 'portal-login.html']]
  };
  B.classList.add(shell);

  /* item ativo: data-nav, data-page ou, se o perfil não tiver esse item, data-alt (ex.: a ficha do cliente acende "Meu trabalho" para o RT e o psicólogo) */
  const navIds = C.groups.flatMap(([, items]) => items.map(x => x[0]));
  const active = navIds.includes(page) ? page : (B.dataset.alt || page);
  const nav = C.groups.map(([label, items]) => (label ? `<p class="nav-label">${label}</p>` : '') +
    `<div class="nav-g">${items.map(([id, t, icon, href, b, k]) => `<a href="${href}" ${id === active ? 'class="on" aria-current="page"' : ''}>${I(icon)}${t}${b ? `<span class="badge ${k || ''}">${b}</span>` : ''}</a>`).join('')}</div>`).join('');
  const side = `<aside class="side" id="side" aria-label="Navegação">
    <a class="brand logo" data-logo="horizontal" style="height:32px" href="${C.home}" aria-label="Lastra — início"></a>
    <nav class="nav">${nav}</nav>
    <div class="side-bottom">
      ${shell === 'interno' ? `<label class="perfil-sw"><span>Ver como <em>só no protótipo</em></span><select id="perfilsel">${Object.entries(PERFIS).map(([k, v]) => `<option value="${k}" ${k === perfil ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></label>` : ''}
      ${shell === 'portal' ? `<div class="perfil-sw"><span>Ver como <em>só no protótipo</em></span><select id="papelsel" aria-label="Ver como: papel">${Object.entries(PAPEIS).map(([k, v]) => `<option value="${k}" ${k === papel ? 'selected' : ''}>${v}</option>`).join('')}</select><select id="empsel" aria-label="Ver como: empresa">${Object.entries(EMPRESAS).map(([k, v]) => `<option value="${k}" ${k === empresa ? 'selected' : ''}>${v.op}</option>`).join('')}</select></div>` : ''}
      ${shell === 'interno' ? '' : `<a class="side-help" href="portal-ajuda.html">${I('help')}Ajuda</a>`}
      <div class="usermenu" id="usermenu" role="menu">${C.menu.map(([ic2, t, h]) => `<a role="menuitem" href="${h}">${I(ic2)}${t}</a>`).join('')}</div>
      <button class="user" id="userbtn" type="button" aria-haspopup="menu" aria-expanded="false"><span class="avatar">${C.user[0]}</span><div><b>${C.user[1]}</b><span>${C.user[2]}</span></div>${I('dots', 's')}</button>
    </div></aside>`;
  const top = `<header class="top">
    <div class="inline"><button class="iconbtn menubtn" id="menubtn" type="button" aria-label="Abrir menu" aria-controls="side" aria-expanded="false">${I('menu')}</button><p class="crumb"><span>${C.prefix} · </span><b>${crumb}</b></p></div>
    <div class="top-r">
      ${shell === 'interno' ? `<form class="search" role="search" action="interno-clientes.html">${I('search', 's')}<input type="search" name="q" placeholder="${C.search}" aria-label="${C.search}"></form>` : ''}
      <button class="iconbtn" id="bell" type="button" aria-label="Notificações — ${C.notes.filter(n => !n[2]).length} novas" aria-expanded="false">${I('bell')}<i></i></button>
      <span class="avatar" aria-hidden="true">${C.user[0]}</span>
      <div class="pop" id="pop" role="region" aria-label="Notificações"><h3>Notificações</h3>
        ${C.notes.map(([t, s, r, h]) => `<a href="${h || 'portal-notificacoes.html'}" class="${r ? 'read' : ''}"><i></i><div>${t}<span>${s}</span></div></a>`).join('')}
        ${shell === 'interno' ? '' : '<a class="all" href="portal-notificacoes.html">Ver todas</a>'}</div>
    </div></header>`;
  const app = document.querySelector('.app');
  app.insertAdjacentHTML('afterbegin', side);
  const main = app.querySelector('.app-main');
  main.insertAdjacentHTML('afterbegin', top);
  const m = main.querySelector('main');
  if (m && !B.hasAttribute('data-nochip')) m.insertAdjacentHTML('afterbegin', `<span class="chip warn sample">${C.chip}</span>`);
  if (m) m.insertAdjacentHTML('beforeend', `<p class="foot">${shell === 'interno' ? 'Painel interno — protótipo visual com dados fictícios. Nada aqui é publicável.' : 'Insumo técnico, não é laudo. Documentos assinados por quem responde tecnicamente. Dados de exemplo.'}</p>`);
  document.body.insertAdjacentHTML('beforeend', '<div class="scrim" id="scrim"></div><div class="toast" id="toast" role="status" aria-live="polite"></div>');

  /* troca de perfil (protótipo): guarda a escolha e abre o início do perfil */
  const psel = document.getElementById('perfilsel');
  if (psel) psel.addEventListener('change', () => { try { localStorage.setItem('lastra-perfil', psel.value); } catch (e) {} location.href = PERFIS[psel.value].home; });

  /* portal: troca de papel, de empresa e de fase (protótipo) */
  [['papelsel', 'papel'], ['empsel', 'empresa']].forEach(([id, k]) => { const s = document.getElementById(id); if (s) s.addEventListener('change', () => { location.href = 'portal-dashboard.html?' + k + '=' + s.value; }); });
  document.querySelectorAll('[data-fase]').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('lastra-fase', b.dataset.fase); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('fase'); if (u.href === location.href) location.reload(); else location.replace(u.href); }));
  if (shell === 'portal' && empresa === 'mercadinho' && window.EMPRESA_MERCADINHO) EMPRESA_MERCADINHO.ligar();

  /* ---------- notificações, menu do usuário, menu no celular ---------- */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bell = $('#bell'), pop = $('#pop'), ub = $('#userbtn'), um = $('#usermenu'), mb = $('#menubtn'), sd = $('#side'), sc = $('#scrim');
  const closeMenus = () => { pop.classList.remove('on'); bell.setAttribute('aria-expanded', false); um.classList.remove('on'); ub.setAttribute('aria-expanded', false); };
  bell.addEventListener('click', e => { e.stopPropagation(); const on = !pop.classList.contains('on'); closeMenus(); pop.classList.toggle('on', on); bell.setAttribute('aria-expanded', on); });
  ub.addEventListener('click', e => { e.stopPropagation(); const on = !um.classList.contains('on'); closeMenus(); um.classList.toggle('on', on); ub.setAttribute('aria-expanded', on); });
  /* menu lateral no celular: foco entra no primeiro link ao abrir e volta ao botão ao fechar */
  mb.addEventListener('click', e => { e.stopPropagation(); const on = !sd.classList.contains('open'); sd.classList.toggle('open', on); sc.classList.toggle('on', on); mb.setAttribute('aria-expanded', on); if (on) { const a = $('.nav a', sd); if (a) setTimeout(() => a.focus(), 30); } });
  document.addEventListener('click', e => { if (!pop.contains(e.target)) closeMenus(); });

  /* ---------- gaveta / modal / toast (foco: entra no diálogo, Tab fica dentro, Esc fecha e o foco volta ao gatilho) ---------- */
  let lastTrigger = null;
  $$('.drawer, .modal').filter(d => !d.hasAttribute('data-static')).forEach(d => { if (!d.hasAttribute('role')) d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); const h = $('h2, h3', d); if (h) { if (!h.id) h.id = (d.id || 'dlg') + '-t'; d.setAttribute('aria-labelledby', h.id); } });
  const FOC = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  function closeAll(restore) {
    const OPEN = '.drawer.on:not([data-static]), .modal.on:not([data-static])';
    const sideWasOpen = sd.classList.contains('open');
    const wasOpen = $$(OPEN).length > 0 || sideWasOpen;
    const menuOpen = pop.classList.contains('on') || um.classList.contains('on');
    $$(OPEN).forEach(d => d.classList.remove('on')); sd.classList.remove('open'); sc.classList.remove('on'); mb.setAttribute('aria-expanded', false); closeMenus();
    if (restore !== false && sideWasOpen && !$$(OPEN).length) { try { mb.focus(); } catch (e) {} }
    else if (restore !== false && wasOpen && lastTrigger && document.contains(lastTrigger)) { try { lastTrigger.focus(); } catch (e) {} }
    else if (restore !== false && menuOpen && !wasOpen) { try { (document.activeElement && document.activeElement.closest('#pop') ? bell : ub).focus(); } catch (e) {} }
  }
  let tt; window.toast = msg => { const t = $('#toast'); t.innerHTML = I('check') + msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
  window.portalCloseAll = closeAll;
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); closeAll(false); const d = document.getElementById(o.dataset.open); if (d) { lastTrigger = o; d.classList.add('on'); sc.classList.add('on'); const f = $('[data-close]', d) || $(FOC, d); if (f) setTimeout(() => f.focus(), 30); } return; }
    if (e.target.closest('[data-close]') || e.target === sc) { closeAll(); }
    const t = e.target.closest('[data-toast]'); if (t) { e.preventDefault(); if (t.dataset.close !== undefined) closeAll(); toast(t.dataset.toast); }
    const ck = e.target.closest('.ck[role=checkbox]'); if (ck) ck.setAttribute('aria-checked', ck.getAttribute('aria-checked') !== 'true');
    const pr = e.target.closest('.pillrow button'); if (pr) { $$('button', pr.parentElement).forEach(b => b.setAttribute('aria-pressed', b === pr)); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeAll(); return; }
    if (e.key === 'Tab') { const d = $('.drawer.on:not([data-static]), .modal.on:not([data-static])'); if (!d) return; const f = $$(FOC, d).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } else if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); } }
  });

  /* ---------- abas ARIA ---------- */
  $$('[data-tabs]').forEach(w => {
    const tabs = $$('[role=tab]', w).filter(t => !t.hasAttribute('data-off')), panels = $$('[role=tabpanel]', w).filter(p => !p.hasAttribute('data-off'));  /* data-off: fora do perfil */
    function go(i, focus) {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.hidden = k !== i);
      if (focus) tabs[i].focus();
      try { history.replaceState(null, '', '#' + tabs[i].dataset.tab); } catch (e) {}
    }
    tabs.forEach((t, i) => { t.addEventListener('click', () => go(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go((i + 1) % tabs.length, true); if (e.key === 'ArrowLeft') go((i - 1 + tabs.length) % tabs.length, true); }); });
    const start = tabs.findIndex(t => [t.dataset.tab, t.dataset.alias].includes(location.hash.slice(1)));   /* data-alias: nome antigo da aba */ go(start >= 0 ? start : 0);
  });
  document.addEventListener('click', e => { const g = e.target.closest('[data-go-tab]'); if (!g) return; const t = $(`[role=tab][data-tab="${g.dataset.goTab}"]`); if (t) { t.click(); t.focus(); } });
  /* ---------- segmentos: <div class="seg" data-seg="grupo"><button data-v="a">…</button></div> + <div data-seg-panel="grupo:a"> ---------- */
  $$('[data-seg]').forEach(s => {
    const g = s.dataset.seg, btns = $$('button', s);
    const show = v => { btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $$(`[data-seg-panel^="${g}:"]`).forEach(p => p.hidden = p.dataset.segPanel !== `${g}:${v}`); };
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
    const init = btns.find(b => b.getAttribute('aria-pressed') === 'true') || btns[0]; show(init.dataset.v);
  });
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => { try { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); } catch (e) {} toast('Copiado'); }));

  /* ---------- filtros, busca, contagem, vazio e "ver mais" (grupo g) ----------
     filtro:   <div class="pillrow" data-filter="g"><button data-f="a">…</button></div>   (data-f="all" mostra tudo)
     linhas:   <… data-fr="g" data-st="a b">  (data-extra: só aparece depois de [data-more="g"])
     busca:    <input data-search="g">      contagem: <b data-count="g:valor">      vazio: <div data-empty="g" hidden> */
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const groups = new Set([...$$('[data-filter]').map(x => x.dataset.filter), ...$$('[data-search]').map(x => x.dataset.search), ...$$('[data-more]').map(x => x.dataset.more), ...$$('[data-self]').map(x => x.dataset.self)]);
  groups.forEach(g => {
    const f = $(`[data-filter="${g}"]`), inp = $(`[data-search="${g}"]`), more = $(`[data-more="${g}"]`), empty = $(`[data-empty="${g}"]`), sels = $$(`[data-self="${g}"]`);   /* data-self: lista de opções; a linha precisa conter o valor */
    const rows = () => $$(`[data-fr="${g}"]`);
    let cur = f ? ((f.querySelector('button[aria-pressed=true]') || f.querySelector('button')).dataset.f || 'all') : 'all', moreOn = !more;
    const has = (r, v) => v === 'all' || (r.dataset.st || '').split(/\s+/).includes(v);
    const base = r => (moreOn || r.dataset.extra === undefined) && r.dataset.off === undefined;   /* data-off: linha fora do estado simulado */
    function apply() {
      const q = norm(inp ? inp.value.trim() : ''); let n = 0;
      rows().forEach(r => { const ok = base(r) && has(r, cur) && (!q || norm(r.textContent).includes(q)) && sels.every(s => !s.value || r.textContent.includes(s.value)); r.hidden = !ok; if (ok) n++; });
      $$(`[data-count^="${g}:"]`).forEach(c => { const v = c.dataset.count.split(':')[1]; c.textContent = rows().filter(r => base(r) && has(r, v)).length; });
      $$(`[data-n="${g}"]`).forEach(c => c.textContent = n);
      if (empty) empty.hidden = n > 0;
    }
    if (f) $$('button', f).forEach(b => b.addEventListener('click', () => { cur = b.dataset.f || 'all'; apply(); }));
    if (inp) { inp.addEventListener('input', apply); if (inp.form) inp.form.addEventListener('submit', e => e.preventDefault()); }
    sels.forEach(s => s.addEventListener('change', apply));
    if (more) more.addEventListener('click', e => { e.preventDefault(); moreOn = true; more.hidden = true; apply(); });
    window['portalApply_' + g] = apply;
    window['portalFilter_' + g] = v => { cur = v; if (f) $$('button', f).forEach(b => b.setAttribute('aria-pressed', (b.dataset.f || 'all') === v)); apply(); };
    apply();
  });

  /* etapas compactas (≤1100px): a etapa atual aparece na janela da linha rolável */
  window.portalCenterStep = () => { const s = $('.steps .step.now') || $('.steps .step:not(.done)'); if (s && s.parentElement.scrollWidth > s.parentElement.clientWidth) s.parentElement.scrollLeft = Math.max(0, s.offsetLeft - 12); };
  window.portalCenterStep();
  expandIcons();
})();
