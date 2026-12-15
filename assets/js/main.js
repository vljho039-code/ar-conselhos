(() => {
  'use strict';
  const C = window.AR_CONFIG || {};
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;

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

  /* ---------- rolagem suave com inércia (roda do mouse, trackpad e links internos) ----------
     Desligada para quem pede menos movimento no sistema. Sem a biblioteca, vale o smooth nativo do CSS. */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const navOffset = () => -(document.getElementById('nav').offsetHeight + 12);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !lenis) return;
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: id === '#topo' ? 0 : navOffset(), duration: 1.3 });
    history.replaceState(null, '', id);
  });

  /* ---------- menu ---------- */
  const nav = $('nav'), menuBtn = $('menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $('menu').addEventListener('click', e => {
    if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); }
  });
  const setNavH = () => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
  setNavH(); addEventListener('resize', setNavH);

  /* item do menu da seção visível */
  const links = [...document.querySelectorAll('#menu a')];
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
      links.forEach(a => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) so.observe(s); });
  }

  /* ---------- contagem até o prazo ---------- */
  const end = new Date(C.prazo || '2026-12-31T23:59:59-03:00').getTime();
  function tick() {
    const ms = Math.max(0, end - Date.now());
    const d = Math.floor(ms / 864e5);
    $('d').textContent = d; $('dTxt').textContent = d;
    $('h').textContent = pad(Math.floor(ms % 864e5 / 36e5));
    $('m').textContent = pad(Math.floor(ms % 36e5 / 6e4));
    $('s').textContent = pad(Math.floor(ms % 6e4 / 1e3));
    /* régua do ano: quanto de 2026 já passou até o prazo */
    const y0 = new Date('2026-01-01T00:00:00-03:00').getTime();
    $('yearBar').style.transform = `scaleX(${Math.min(1, (Date.now() - y0) / (end - y0)).toFixed(4)})`;
    if (!ms) { $('countLabel').textContent = 'Prazo encerrado'; $('countSr').textContent = 'O prazo de 31/12 terminou.'; return false; }
    return true;
  }
  if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }

  /* ---------- animações que só revelam estado (o texto já está na página) ---------- */
  const doc = $('doc'), bars = $('bars'), steps = $('steps'), tl = $('tl'), mf = $('manifesto');
  if (reduce) document.body.classList.add('reduce');

  /* frase do diferencial: cada palavra acende conforme a leitura avança na rolagem */
  const words = [];
  if (!reduce) {
    const wrapWords = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const s = document.createElement('span');
            s.className = 'w' + (node.classList && node.classList.contains('key') ? ' key' : '');
            s.textContent = t; frag.append(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrapWords(n);
      });
    };
    mf.setAttribute('aria-label', mf.textContent.replace(/\s+/g, ' ').trim());
    wrapWords(mf);
    [...mf.children].forEach(c => c.setAttribute('aria-hidden', 'true'));
  }

  if (!reduce && 'IntersectionObserver' in window) {
    doc.classList.add('pre'); bars.classList.add('pre');
    steps.style.setProperty('--p', 0);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (e.target === doc) {
        const rows = doc.querySelectorAll('li');
        rows.forEach((li, i) => { li.style.transitionDelay = (i * .2) + 's'; });
        doc.querySelector('.seal').style.setProperty('--d', (rows.length * .2) + 's');
        doc.classList.remove('pre');
      } else if (e.target === steps) steps.style.setProperty('--p', 1);
      else e.target.classList.remove('pre');
    }), { threshold: .35 });
    [doc, bars, steps].forEach(el => io.observe(el));
    let raf = 0;
    const frame = () => {
      raf = 0;
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)).toFixed(3));
      if (words.length) {
        const m = mf.getBoundingClientRect();
        /* começa quando a frase entra no terço de baixo e termina quando chega ao meio da tela */
        const p = Math.min(1, Math.max(0, (innerHeight * .85 - m.top) / (innerHeight * .45 + m.height * .5)));
        const lit = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();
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
  const MOL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const minStart = Date.now() + (C.antecedenciaHoras ?? 2) * 36e5;
  const off = new Set(C.semAtendimento || []);
  const hours = C.horarios || ['10:00', '14:00', '16:00'];

  const days = [];
  for (let i = 0, cur = new Date(at(ymdOf(new Date()), '12:00')); days.length < (C.diasUteis || 10) && i < 60; i++, cur = new Date(cur.getTime() + 864e5)) {
    const ymd = ymdOf(cur), wd = new Date(`${ymd}T12:00:00Z`).getUTCDay();
    if (wd === 0 || wd === 6 || off.has(ymd)) continue;
    const free = hours.filter(h => at(ymd, h).getTime() >= minStart);
    if (!free.length) continue;
    const [y, m, dd] = ymd.split('-').map(Number);
    days.push({ ymd, free, wd, short: `${WD[wd]}`, day: dd, mon: MO[m - 1], long: `${WDL[wd]}, ${dd} de ${MOL[m - 1]}`, br: `${pad(dd)}/${pad(m)}` });
  }

  let selDay = null, selTime = null;
  const datesEl = $('dates'), timesEl = $('times');
  datesEl.innerHTML = days.map((d, i) =>
    `<button type="button" class="chip" role="radio" aria-checked="false" tabindex="${i ? -1 : 0}" data-i="${i}" aria-label="${d.long}">${d.short}<b>${d.day}</b>${d.mon}</button>`).join('');

  function renderTimes() {
    if (!selDay) { timesEl.innerHTML = '<p class="sub" style="grid-column:1/-1">Escolha um dia primeiro.</p>'; return; }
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
    return `Olá, sou ${val(nome)}, do ${val(cons)}, ${uf.value}. Quero agendar o diagnóstico gratuito de 30 minutos no dia ${selDay.br}, às ${selTime.replace(':00', 'h')}. Pode confirmar?`;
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

  if (days.length) pickDay(datesEl.querySelector('.chip')); else renderTimes();
  render();

  /* ---------- formulário curto ---------- */
  const form = $('leadForm'), tg = $('formToggle'), st = $('fStatus');
  tg.addEventListener('click', () => {
    form.hidden = !form.hidden;
    tg.setAttribute('aria-expanded', !form.hidden);
    if (!form.hidden) $('fNome').focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    st.className = 'status'; st.textContent = '';
    const bad = [...form.querySelectorAll('[required]')].find(el => el.type === 'checkbox' ? !el.checked : !el.checkValidity() || !el.value.trim());
    if (bad) {
      st.className = 'status err';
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
      st.className = 'status ok'; st.textContent = 'Abrimos o seu e-mail com a mensagem pronta. É só enviar.';
      return;
    }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      st.className = 'status ok'; st.textContent = 'Recebemos seu contato. Retornamos em até 1 dia útil.';
      track('lead_form');
    } catch {
      st.className = 'status err'; st.textContent = 'Não foi possível enviar agora. Tente pelo WhatsApp ou escreva para ' + C.formEmailDestino + '.';
    } finally { btn.disabled = false; }
  });

  /* ---------- barra fixa inferior ---------- */
  const dock = $('dock');
  const dockFocus = dock.querySelectorAll('a');
  const setDockPad = () => document.documentElement.style.setProperty('--dock-h', (dock.offsetHeight + 24) + 'px');
  setDockPad(); addEventListener('resize', setDockPad);
  if ('IntersectionObserver' in window) {
    const seen = new Map();
    const upd = () => {
      const hide = seen.get('heroBtns') !== false || seen.get('diagnostico') || seen.get('footer');
      dock.classList.toggle('off', !!hide);
      dock.setAttribute('aria-hidden', !!hide);
      dockFocus.forEach(a => { a.tabIndex = hide ? -1 : 0; });
    };
    const dio = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target.id || 'footer', e.isIntersecting)); upd(); }, { threshold: 0 });
    [$('heroBtns'), $('diagnostico'), document.querySelector('footer')].forEach(el => dio.observe(el));
  } else { dock.classList.remove('off'); dock.setAttribute('aria-hidden', 'false'); }

  $('ano').textContent = new Date().getFullYear();
})();
