(() => {
  'use strict';
  const C = window.AR_CONFIG || {};
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
  const MOL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* ---------- mensuração (só com ID configurado e após consentimento) ---------- */
  const track = (name, params = {}) => {
    if (window.gtag) window.gtag('event', name, params);
    if (window.fbq) window.fbq('trackCustom', name, params);
  };
  function loadAnalytics() {
    if (C.ga4) {
      const s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.ga4;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', C.ga4);
    }
    if (C.metaPixel) {
      /* eslint-disable */
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      /* eslint-enable */
      window.fbq('init', C.metaPixel); window.fbq('track', 'PageView');
    }
  }
  if (C.ga4 || C.metaPixel) {
    const k = 'ar_consent';
    const v = localStorage.getItem(k);
    if (v === 'yes') loadAnalytics();
    else if (v !== 'no') {
      const box = $('cookie'); box.hidden = false;
      $('ckYes').onclick = () => { localStorage.setItem(k, 'yes'); box.hidden = true; loadAnalytics(); };
      $('ckNo').onclick = () => { localStorage.setItem(k, 'no'); box.hidden = true; };
    }
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-track]');
    if (el) track(el.dataset.track);
  });

  /* ---------- rolagem suave com inércia ----------
     Desligada para quem pede menos movimento no sistema. */
  let lenis = null;
  if (!reduce && window.Lenis) {
    /* syncTouch: o dedo também ganha a rolagem suave, com inércia ao soltar */
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, syncTouch: true, syncTouchLerp: 0.075, touchInertiaMultiplier: 28 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const navOffset = () => -($('nav').offsetHeight - 2);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !lenis) return;
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(id === '#topo' ? 0 : el, { offset: navOffset(), duration: 1.4 });
    history.replaceState(null, '', id);
  });

  /* ---------- menu ---------- */
  const nav = $('nav'), menuBtn = $('menuBtn');
  const closeMenu = () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); };
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $('menu').addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
  const setNavH = () => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
  setNavH(); addEventListener('resize', setNavH);

  /* item do menu da seção visível */
  const links = [...document.querySelectorAll('#menu a')];
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) so.observe(s); });
  }

  /* ---------- contagem até o prazo: roda de números + mês ---------- */
  const end = new Date(C.prazo || '2026-12-31T23:59:59-03:00').getTime();
  const brt = t => { const b = new Date(t - 3 * 36e5); return { y: b.getUTCFullYear(), m: b.getUTCMonth(), d: b.getUTCDate() }; };
  const wheel = $('wheel');
  let wheelDay = null, spans = [];

  function buildWheel(d) {
    wheelDay = d;
    wheel.innerHTML = '';
    spans = [];
    for (let v = d + 16; v >= Math.max(0, d - 5); v--) {
      const s = document.createElement('span');
      s.className = 'num'; s.textContent = v; s.dataset.v = v;
      wheel.append(s); spans.push(s);
    }
  }
  /* cada número ocupa uma face do cilindro: gira para trás em X e se afasta, borra e apaga */
  const STEP = 34, R = 1.62;
  function placeWheel(pos) {
    const at = Math.round(pos);
    spans.forEach(s => {
      const k = +s.dataset.v - pos; /* positivo = acima (mais dias) */
      const a = Math.abs(k);
      if (a > 2.4) { s.style.visibility = 'hidden'; return; }
      s.style.visibility = '';
      s.style.transform = `translateZ(-${R}em) rotateX(${(k * STEP).toFixed(2)}deg) translateZ(${R}em)`;
      s.style.opacity = clamp(1 - a * .34, 0, 1).toFixed(3);
      s.style.filter = a < .04 ? 'none' : `blur(${Math.min(a * 2.6, 6).toFixed(2)}px)`;
      s.classList.toggle('cur', +s.dataset.v === at && a < .5);
    });
  }
  function spin(d) {
    if (reduce) { placeWheel(d); return; }
    const from = d + 12, t0 = performance.now(), dur = 1700;
    const step = t => {
      const p = clamp((t - t0) / dur);
      placeWheel(from + (d - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function buildMonth() {
    const box = $('month'); if (!box) return;
    const e = brt(end), n = brt(Date.now());
    if (e.y !== n.y || e.m !== n.m) { box.hidden = true; return; }
    const first = new Date(Date.UTC(e.y, e.m, 1)).getUTCDay();
    const cells = [];
    for (let i = 0; i < first; i++) cells.push('<li class="blank"></li>');
    for (let d = 1; d <= e.d; d++) cells.push(`<li class="${d < n.d ? 'past' : d === n.d ? 'today' : d === e.d ? 'end' : ''}">${d}</li>`);
    box.innerHTML = `<p><span>${MOL[e.m][0].toUpperCase() + MOL[e.m].slice(1)}</span><span>hoje · ${pad(n.d)}/${pad(n.m + 1)}</span></p><ol>${cells.join('')}</ol>`;
  }

  function tick() {
    const ms = Math.max(0, end - Date.now());
    const d = Math.floor(ms / 864e5);
    $('dTxt').textContent = d;
    $('h').textContent = pad(Math.floor(ms % 864e5 / 36e5));
    $('m').textContent = pad(Math.floor(ms % 36e5 / 6e4));
    $('s').textContent = pad(Math.floor(ms % 6e4 / 1e3));
    if (d !== wheelDay) { const first = wheelDay === null; buildWheel(d); buildMonth(); if (first) spin(d); else placeWheel(d); }
    if (!ms) { $('countLabel').innerHTML = '<span>prazo</span><span><em>encerrado</em></span>'; $('countSr').textContent = 'O prazo de 31/12 terminou.'; return false; }
    return true;
  }
  if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }

  /* ---------- logos dos clientes: sem arquivo, fica o nome escrito ---------- */
  document.querySelectorAll('.tile .mark img').forEach(img => {
    const drop = () => img.remove();
    if (img.complete && !img.naturalWidth) drop(); else img.addEventListener('error', drop);
  });
  /* luz que segue o ponteiro nos cartões */
  const tiles = $('tiles');
  tiles.addEventListener('pointermove', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  /* ---------- barras do caso: crescem quando aparecem ---------- */
  const bars = $('bars');
  if (!reduce && 'IntersectionObserver' in window) {
    bars.classList.add('pre');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { bars.classList.remove('pre'); io.disconnect(); }
    }), { threshold: .4 });
    io.observe(bars);
  }

  /* ---------- comparação no celular: duas abas, um lado por vez ---------- */
  const seg = $('seg'), vs = $('vs');
  if (seg && vs) {
    const tabs = [...seg.querySelectorAll('[role=tab]')];
    const show = k => {
      seg.dataset.on = k; vs.dataset.show = k;
      tabs.forEach(t => { const on = t.dataset.show === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    };
    tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.show)));
    seg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const k = seg.dataset.on === 'good' ? 'bad' : 'good';
      show(k); seg.querySelector(`[data-show=${k}]`).focus();
    });
    show('good');
  }

  /* ---------- tudo que é ligado à rolagem roda num único quadro ---------- */
  const story = $('como-funciona');
  if (!reduce) {
    const flows = [...document.querySelectorAll('[data-flow]')];
    const chans = [...document.querySelectorAll('#arc .chan')];
    const arc = $('arc');
    const rail = $('rail');
    const steps = [...rail.children];
    const vis = steps.map(el => el.querySelector('.step-vis'));
    const bits = [...story.querySelectorAll('.progress i')];
    const stepN = $('stepN');
    const N = steps.length;
    /* no celular a página fica calma: etapas em lista, painéis e canais parados */
    const calm = matchMedia('(max-width:640px)');
    const setMode = () => {
      story.classList.toggle('live', !calm.matches);
      if (calm.matches) {
        steps.forEach(el => { el.style.cssText = ''; el._t = el._f = undefined; el._c = {}; });
        flows.forEach(el => el.style.removeProperty('--in'));
        chans.forEach(c => ['--tilt', '--rise', '--op'].forEach(k => c.style.removeProperty(k)));
        flows.concat(chans).forEach(el => { el._c = {}; });
      }
      onScroll();
    };
    /* cada etapa ganha ~70% de uma tela de rolagem */
    const measure = () => story.style.setProperty('--h', Math.round(innerHeight * (1 + (N - 1) * .72)) + 'px');
    measure();
    addEventListener('resize', measure);
    /* inclinação leve do cartão da frente seguindo o mouse */
    let mx = 0, my = 0, tx = 0, ty = 0;
    let sC = null; /* posição exibida do carrossel, que persegue a da rolagem com inércia */
    const set = (el, k, v) => { if (el._c === undefined) el._c = {}; if (el._c[k] !== v) { el._c[k] = v; el.style.setProperty(k, v); } };

    let raf = 0;
    const frame = () => {
      raf = 0;
      if (calm.matches) return;
      const vh = innerHeight;

      /* painéis sobem e encostam no lugar enquanto entram na tela, sem corte */
      flows.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.top > vh * 1.1 || r.bottom < -vh * .2) { set(el, '--in', r.top > vh ? '0' : '1'); return; }
        const p = clamp((vh - r.top) / (vh * .5));
        set(el, '--in', (1 - Math.pow(1 - p, 2)).toFixed(3));
      });

      /* canais: o arco se levanta conforme a seção chega */
      const ar = arc.getBoundingClientRect();
      if (ar.top < vh * 1.2 && ar.bottom > -100) {
        const t = clamp((vh - ar.top) / (vh * .7));
        chans.forEach((c, i) => {
          const l = clamp(t * 1.5 - Math.abs(i - 2) * .16);
          const e = 1 - Math.pow(1 - l, 3);
          set(c, '--tilt', ((1 - e) * 46).toFixed(2) + 'deg');
          set(c, '--rise', ((1 - e) * 60).toFixed(1) + 'px');
          set(c, '--op', (.15 + e * .85).toFixed(3));
        });
      }

      /* carrossel 3D em curva: o centro cresce e vem à frente, os lados dobram para trás, encolhem e somem no fundo */
      const r = story.getBoundingClientRect();
      if (r.top < vh * 1.2 && r.bottom > -vh * .2) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const raw = p * (N - 1), base = Math.min(Math.floor(raw), N - 2), f = raw - base;
        const g = clamp((f - .2) / .6), sT = base + g * g * g * (g * (g * 6 - 15) + 10);
        if (sC === null) sC = sT;
        sC += (sT - sC) * .085;
        mx += (tx - mx) * .08; my += (ty - my) * .08;
        const moving = Math.abs(sT - sC) > .0004 || Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002;
        if (!moving) sC = sT;
        const s = sC, w = steps[0].offsetWidth;
        /* fila plana: os cartões só deslizam para o lado; quem sai do centro encolhe um pouco e borra */
        const gap = Math.min(40, w * .05);
        steps.forEach((el, i) => {
          const d = i - s, a = Math.abs(d), n = Math.min(a, 1);
          const x = d * (w * .96 + gap);
          const sc = 1 - .06 * n;
          const t = `translate3d(${x.toFixed(1)}px,0,0) scale(${sc.toFixed(4)})`;
          if (el._t !== t) { el._t = t; el.style.transform = t; }
          const bl = Math.min(a * 5, 7);
          const fl = bl > .05 ? `blur(${bl.toFixed(2)}px)` : 'none';
          if (el._f !== fl) { el._f = fl; el.style.filter = fl; }
          set(el, 'opacity', a > 2.2 ? '0' : clamp(1 - n * .35 - Math.max(0, a - 1) * .5).toFixed(3));
          set(el, '--on', (1 - n).toFixed(3));
          set(el, '--dim', '0');
          set(el, 'z-index', String(100 - Math.round(a * 10)));
          el.style.pointerEvents = a < .5 ? '' : 'none';
        });
        set(story, '--glow', (1 - Math.min(1, Math.abs(s - Math.round(s)) * 2.2)).toFixed(3));
        bits.forEach((b, i) => set(b, '--f', clamp(s - i + 1).toFixed(3)));
        stepN.textContent = `${pad(Math.round(s) + 1)} / ${pad(N)}`;
        if (moving) onScroll();
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    calm.addEventListener('change', setMode);
    setMode();
    frame();
  }

  /* ---------- agenda rolante ---------- */
  const UF = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
  $('bUf').insertAdjacentHTML('beforeend', UF.map(u => `<option>${u}</option>`).join(''));

  const BRT = -3; /* Brasília, sem horário de verão */
  const at = (ymd, hm) => new Date(`${ymd}T${hm}:00-03:00`);
  const ymdOf = d => { const b = new Date(d.getTime() + BRT * 36e5); return `${b.getUTCFullYear()}-${pad(b.getUTCMonth() + 1)}-${pad(b.getUTCDate())}`; };
  const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const WDL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const MO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const minStart = Date.now() + (C.antecedenciaHoras ?? 2) * 36e5;
  const off = new Set(C.semAtendimento || []);
  const inRecess = ymd => (C.recesso || []).some(r => ymd >= r.de && ymd <= r.ate);
  const hours = C.horarios || ['10:00', '14:00', '16:00'];

  const days = [];
  for (let i = 0, cur = new Date(at(ymdOf(new Date()), '12:00')); days.length < (C.diasUteis || 10) && i < 90; i++, cur = new Date(cur.getTime() + 864e5)) {
    const ymd = ymdOf(cur), wd = new Date(`${ymd}T12:00:00Z`).getUTCDay();
    if (wd === 0 || wd === 6 || off.has(ymd) || inRecess(ymd)) continue;
    const free = hours.filter(h => at(ymd, h).getTime() >= minStart);
    if (!free.length) continue;
    const [y, m, dd] = ymd.split('-').map(Number);
    days.push({ ymd, free, wd, y, short: `${WD[wd]}`, day: dd, mon: MO[m - 1], long: `${WDL[wd]}, ${dd} de ${MOL[m - 1]} de ${y}`, br: `${pad(dd)}/${pad(m)}/${y}` });
  }

  let selDay = null, selTime = null;
  const datesEl = $('dates'), timesEl = $('times');
  /* todos os dias visíveis de uma vez (grade), com o ano; nenhum vem pré-selecionado */
  datesEl.innerHTML = days.map((d, i) =>
    `<button type="button" class="chip" role="radio" aria-checked="false" tabindex="${i ? -1 : 0}" data-i="${i}" aria-label="${d.long}">${d.short}<b>${d.day}</b>${d.mon}/${String(d.y).slice(2)}</button>`).join('');

  function renderTimes() {
    if (!selDay) { timesEl.innerHTML = '<p class="bsub">Escolha um dia primeiro.</p>'; return; }
    timesEl.innerHTML = selDay.free.map((h, i) =>
      `<button type="button" class="slot" role="radio" aria-checked="${h === selTime}" tabindex="${(selTime ? h === selTime : !i) ? 0 : -1}" data-h="${h}" aria-label="${h.replace(':00', 'h')}">${h.replace(':00', 'h')}</button>`).join('');
  }
  /* setas do teclado nos grupos de rádio */
  function radioKeys(group, onPick) {
    group.addEventListener('keydown', e => {
      const items = [...group.querySelectorAll('[role=radio]')];
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!n) return;
      e.preventDefault();
      const next = items[(i + n + items.length) % items.length];
      next.focus(); onPick(next);
    });
  }
  function pickDay(btn) {
    selDay = days[+btn.dataset.i];
    if (selTime && !selDay.free.includes(selTime)) selTime = null;
    datesEl.querySelectorAll('.chip').forEach(b => { const on = b === btn; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    renderTimes(); render();
    track('agenda_dia', { dia: selDay.ymd });
  }
  function pickTime(btn) {
    selTime = btn.dataset.h;
    timesEl.querySelectorAll('.slot').forEach(b => { const on = b === btn; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    render();
    track('agenda_horario', { horario: selTime });
  }
  datesEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) pickDay(b); });
  timesEl.addEventListener('click', e => { const b = e.target.closest('.slot'); if (b) pickTime(b); });
  radioKeys(datesEl, pickDay); radioKeys(timesEl, pickTime);

  const nome = $('bNome'), cons = $('bConselho'), uf = $('bUf');
  const val = el => el.value.trim();
  function message() {
    return `Olá, sou ${val(nome)}, do ${val(cons)}, ${uf.value}. Quero agendar o diagnóstico gratuito de 30 minutos no dia ${selDay.br} (${WDL[selDay.wd]}), às ${selTime.replace(':00', 'h')}, horário de Brasília. Pode confirmar?`;
  }
  function render() {
    const missing = [];
    if (!selDay || !selTime) missing.push('horário');
    if (!val(nome)) missing.push('nome');
    if (!val(cons)) missing.push('conselho');
    if (!uf.value) missing.push('UF');
    const ready = !missing.length;
    $('wa').disabled = !ready;
    if (selDay && selTime) {
      $('msg').innerHTML = '';
      const b = document.createElement('b'); b.textContent = `${selDay.long[0].toUpperCase() + selDay.long.slice(1)}, às ${selTime.replace(':00', 'h')}`;
      $('msg').append(b, '\n', ready ? message() : 'Preencha seus dados para montar a mensagem.');
    } else {
      $('msg').textContent = 'Escolha dia e horário. A mensagem aparece aqui, pronta para enviar.';
    }
    $('hint').textContent = ready ? 'Abre o WhatsApp com a mensagem pronta.' : (missing[0] === 'horário' ? 'Escolha um horário para continuar.' : 'Falta: ' + missing.join(', ') + '.');
  }
  [nome, cons, uf].forEach(el => el.addEventListener('input', render));

  /* agenda só depois do pedido de confirmação */
  const gfmt = d => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  function calendarLinks() {
    const st = at(selDay.ymd, selTime), en = new Date(st.getTime() + (C.duracaoMinutos || 30) * 6e4);
    const title = 'Diagnóstico gratuito AR Online · time de inteligência';
    const details = `Diagnóstico gratuito de 30 minutos, online, com o time de inteligência da AR Online. Conselho: ${val(cons)}, ${uf.value}. Contato: lilian@ar-online.com.br, (17) 99229-1121.`;
    $('gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title)
      + '&dates=' + gfmt(st) + '/' + gfmt(en) + '&details=' + encodeURIComponent(details);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AR Online//Diagnostico//PT', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@ar-online.com.br', 'DTSTAMP:' + gfmt(new Date()), 'DTSTART:' + gfmt(st), 'DTEND:' + gfmt(en),
      'SUMMARY:' + title, 'DESCRIPTION:' + details.replace(/[,;]/g, m => '\\' + m), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const old = $('ics').href; if (old.startsWith('blob:')) URL.revokeObjectURL(old);
    $('ics').href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  }
  $('wa').addEventListener('click', () => {
    if ($('wa').disabled) return;
    window.open(wa(message()), '_blank', 'noopener');
    calendarLinks();
    $('after').hidden = false;
  });

  const OTHER = 'Olá. Os horários disponíveis na página não servem para mim. Podemos marcar o diagnóstico gratuito de 30 minutos em outro dia?';
  const GENERIC = 'Olá. Quero agendar o diagnóstico gratuito de 30 minutos com o time de inteligência da AR Online.';
  $('other').href = wa(OTHER);
  $('dockWa').href = wa(GENERIC);

  /* sem pré-seleção: a pessoa escolhe o dia */
  if (!days.length) datesEl.innerHTML = '<p class="bsub">Sem horários nos próximos dias. Use “Pedir outro horário” abaixo.</p>';
  renderTimes();
  render();

  /* agenda real do Comercial: com o link configurado, troca a escolha de dia e horário pelo botão da agenda */
  if (C.agendaUrl) {
    const book = $('book');
    book.querySelectorAll('fieldset, #msg, #wa, #hint, #after').forEach(el => { el.hidden = true; });
    const a = document.createElement('a');
    a.className = 'btn'; a.href = C.agendaUrl; a.target = '_blank'; a.rel = 'noopener';
    a.dataset.track = 'agenda_comercial';
    a.textContent = 'Ver horários disponíveis e agendar';
    book.querySelector('.bsub').after(a);
    book.querySelector('.ttl').textContent = 'Escolha um horário na agenda do nosso time';
    book.querySelector('.bsub').textContent = 'A agenda mostra só os horários livres do time. Horário de Brasília.';
    const pn = book.querySelector('.privacy-note');
    if (pn) { pn.innerHTML = 'Os dados que você informar na agenda são usados apenas para confirmar o diagnóstico, conforme a <a href="privacidade.html">política de privacidade</a>.'; a.after(pn); }
  }

  /* ---------- formulário curto ---------- */
  const form = $('leadForm'), tg = $('formToggle'), st = $('fStatus');
  tg.addEventListener('click', () => {
    form.hidden = !form.hidden;
    tg.setAttribute('aria-expanded', !form.hidden);
    if (!form.hidden) $('fNome').focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    st.className = 'fstatus'; st.textContent = '';
    const bad = [...form.querySelectorAll('[required]')].find(el => el.type === 'checkbox' ? !el.checked : !el.checkValidity() || !el.value.trim());
    if (bad) {
      st.className = 'fstatus err';
      st.textContent = bad.type === 'checkbox' ? 'Marque a autorização para enviarmos o retorno.' : 'Confira o campo ' + form.querySelector(`label[for=${bad.id}]`).textContent + '.';
      bad.focus(); return;
    }
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;
    delete data._gotcha;
    data.origem = 'Página conselhos · diagnóstico';
    if (!C.formEndpoint) {
      const body = `Nome: ${data.nome}\nConselho: ${data.conselho}\nE-mail: ${data.email}\nTelefone: ${data.telefone}\n\nQuero agendar o diagnóstico gratuito de 30 minutos.`;
      location.href = `mailto:${C.formEmailDestino}?subject=${encodeURIComponent('Diagnóstico gratuito · ' + data.conselho)}&body=${encodeURIComponent(body)}`;
      st.className = 'fstatus ok'; st.textContent = 'Abrimos o seu e-mail com a mensagem pronta. É só enviar.';
      return;
    }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      st.className = 'fstatus ok'; st.textContent = 'Recebemos seu contato. Retornamos em até 1 dia útil.';
      track('lead_form');
    } catch {
      st.className = 'fstatus err'; st.textContent = 'Não foi possível enviar agora. Tente pelo WhatsApp ou escreva para ' + C.formEmailDestino + '.';
    } finally { btn.disabled = false; }
  });

  /* ---------- barra fixa inferior ---------- */
  const dock = $('dock');
  const dockFocus = dock.querySelectorAll('a');
  const setDockPad = () => document.documentElement.style.setProperty('--dock-h', (dock.offsetHeight + 24) + 'px');
  setDockPad(); addEventListener('resize', setDockPad);
  /* A barra só aparece depois que a pessoa passou dos botões do topo (não cobre o texto do topo)
     e some em Como funciona, no agendamento e no rodapé (não cobre campos nem botões).
     Calculado pela posição na rolagem, para não depender do atraso do IntersectionObserver. */
  const heroBtns = $('heroBtns'), hideIn = [$('como-funciona'), $('diagnostico'), document.querySelector('footer')];
  let dockRaf = 0;
  const updDock = () => {
    dockRaf = 0;
    const vh = innerHeight, dh = dock.offsetHeight + 24;
    const passedHero = heroBtns.getBoundingClientRect().bottom < 0;
    const over = hideIn.some(el => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > vh - dh; });
    const hide = !passedHero || over;
    if (dock.classList.contains('off') === hide) return;
    dock.classList.toggle('off', hide);
    dock.setAttribute('aria-hidden', hide);
    dockFocus.forEach(a => { a.tabIndex = hide ? -1 : 0; });
  };
  const queueDock = () => { if (!dockRaf) dockRaf = requestAnimationFrame(updDock); };
  addEventListener('scroll', queueDock, { passive: true });
  addEventListener('resize', queueDock);
  updDock();

  $('ano').textContent = new Date().getFullYear();
})();
