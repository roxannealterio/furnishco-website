{
  const doc = document.documentElement, body = document.body;
  doc.classList.remove('no-js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header: hides on scroll down, returns solid on scroll up ---------- */
  const hdr = document.querySelector('.hdr');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, dy = y - lastY;
    if (hdr && !body.classList.contains('menu-open')) {
      if (y > 140 && dy > 5) hdr.classList.add('hide');
      else if (dy < -5 || y <= 140) hdr.classList.remove('hide');
      hdr.classList.toggle('solid', y > 40);
    }
    if (Math.abs(dy) > 5) lastY = y;
  };
  let idle;
  const totop = document.querySelector('.totop');
  addEventListener('scroll', () => {
    onScroll();
    clearTimeout(idle);
    idle = setTimeout(() => { if (hdr && !body.classList.contains('menu-open')) hdr.classList.remove('hide'); }, 350);
    if (totop) {
      const nf = document.querySelector('form.news');
      const r = nf ? nf.getBoundingClientRect() : null;
      const overNews = r && r.top < innerHeight - 20 && r.bottom > innerHeight - 100;
      totop.classList.toggle('show', scrollY > 700 && !overNews);
    }
  }, { passive: true }); onScroll();
  if (totop) totop.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

  /* ---------- menu panel ---------- */
  const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  const track = menu && menu.querySelector('.m-track');
  const view = n => { if (track) track.style.transform = `translateX(${-50 * n}%)`; };
  const openMenu = () => { body.classList.add('menu-open'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); view(0); setTimeout(() => menu.querySelector('.m-link').focus(), 300); };
  const closeMenu = () => { body.classList.remove('menu-open'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); };
  if (burger && menu) {
    burger.addEventListener('click', openMenu);
    menu.querySelector('.m-close').addEventListener('click', closeMenu);
    menu.addEventListener('click', e => { if (e.target === menu) closeMenu(); });
    menu.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => view(+b.dataset.view)));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { body.classList.remove('menu-open'); menu.setAttribute('aria-hidden', 'true'); }));
    addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu(); });
  }

  /* ---------- hero slideshow ---------- */
  const slides = [...document.querySelectorAll('.slide')], dots = [...document.querySelectorAll('.dot')];
  if (slides.length > 1) {
    let cur = 0, timer;
    const show = n => {
      slides[cur].classList.remove('on'); slides[cur].setAttribute('aria-hidden', 'true'); dots[cur].removeAttribute('aria-current');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('on'); slides[cur].removeAttribute('aria-hidden'); dots[cur].setAttribute('aria-current', 'true');
    };
    const play = () => { if (calm) return; clearInterval(timer); timer = setInterval(() => show(cur + 1), 6000); };
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); play(); }));
    const hero = document.querySelector('.hero'); let sx = null;
    hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); play(); } });
    play();
  }

  /* ---------- reveal + headings word by word ---------- */
  if ('IntersectionObserver' in window && !calm) {
    document.querySelectorAll('.ws-me').forEach(h => {
      if (h.children.length) return;
      const words = h.textContent.trim().split(/\s+/); h.textContent = '';
      words.forEach((w, i) => {
        const o = document.createElement('span'), n = document.createElement('span');
        o.className = 'w'; n.textContent = w; n.style.transitionDelay = (i * 60) + 'ms';
        o.appendChild(n); h.appendChild(o); if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
      });
      h.classList.add('ws');
    });
    const io = new IntersectionObserver(en => en.forEach(x => {
      if (!x.isIntersecting) return;
      x.target.classList.add('in'); x.target.querySelectorAll('.ws').forEach(h => h.classList.add('win'));
      if (x.target.classList.contains('ws')) x.target.classList.add('win');
      io.unobserve(x.target);
    }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.rv, .ws').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
  }

  /* ---------- photos drift as you scroll ---------- */
  if (!calm) {
    const items = [...document.querySelectorAll('.drift img, .banner > img')];
    let tick = false;
    const drift = () => {
      const vh = innerHeight;
      items.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) return;
        img.style.setProperty('--drift', (((r.top + r.height / 2) - vh / 2) / vh * -30).toFixed(1) + 'px');
      });
      tick = false;
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  /* ---------- package tabs (phones) ---------- */
  document.querySelectorAll('.pk-wrap').forEach(w => {
    const tabs = [...w.querySelectorAll('.pk-tab')], cards = [...w.querySelectorAll('.pk')];
    const sel = i => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); cards.forEach((c, k) => c.classList.toggle('on', k === i)); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(i));
      t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; sel(n); tabs[n].focus(); } });
    });
    const g = w.querySelector('.pk-grid'); let sx = null;
    g.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { const c = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'); sel((c + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length); } });
  });

  /* ---------- before / after ---------- */
  document.querySelectorAll('[data-ba]').forEach(ba => {
    const range = ba.querySelector('.ba-range'); let drag = false;
    const set = p => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--pos', p + '%'); range.value = Math.round(p); };
    const at = e => { const r = ba.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    ba.addEventListener('pointerdown', e => { drag = true; ba.setPointerCapture(e.pointerId); set(at(e)); ba.classList.add('drag'); });
    ba.addEventListener('pointermove', e => { if (drag) set(at(e)); });
    ['pointerup', 'pointercancel'].forEach(t => ba.addEventListener(t, () => { drag = false; ba.classList.remove('drag'); }));
    range.addEventListener('input', () => set(+range.value));
    if (!calm && 'IntersectionObserver' in window) {
      new IntersectionObserver((en, ob) => {
        if (!en[0].isIntersecting) return; ob.disconnect();
        let t0 = null;
        const step = ts => { if (!t0) t0 = ts; const k = (ts - t0) / 1600; if (k > 1 || drag) return; set(50 + Math.sin(k * Math.PI * 2) * 18); requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, { threshold: .6 }).observe(ba);
    }
  });

  /* ---------- lookbook slider progress ---------- */
  const lt = document.querySelector('.lb-track'), lbar = document.querySelector('.lb-bar span');
  if (lt && lbar) {
    const upd = () => { const max = lt.scrollWidth - lt.clientWidth, w = Math.max(14, lt.clientWidth / lt.scrollWidth * 100); lbar.style.width = w + '%'; lbar.style.left = (max > 0 ? lt.scrollLeft / max * (100 - w) : 0) + '%'; };
    lt.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- lookbook filters ---------- */
  const filters = document.querySelectorAll('.filter');
  filters.forEach(f => f.addEventListener('click', () => {
    const c = f.dataset.f;
    filters.forEach(o => o.setAttribute('aria-pressed', o === f));
    document.querySelectorAll('.lbi').forEach(p => { p.hidden = !(c === 'all' || p.dataset.cat === c); });
  }));

  /* ---------- style quiz ---------- */
  const STY = {
    warm: ['Warm Minimal', 'style-warm-minimal.jpg', 'Bouclé, travertine and soft neutrals. Calm, layered and quietly luxe.'],
    coastal: ['Coastal', 'style-coastal.jpg', 'Linen, rattan and pale timber. Relaxed and light, made for Queensland living.'],
    classic: ['Classic', 'style-classic.jpg', 'Timeless shapes, warm timber and elegant detail that never dates.'],
    luxe: ['Modern Luxe', 'style-modern-luxe.jpg', 'Stone, dark timber and sculptural pieces for a bold, hotel like finish.']
  };
  const USE = {
    live: ['Signature', 'off-the-plan', 'For a home you live in, we suggest the Signature package.'],
    stay: ['Signature', 'stay', 'For a short stay, we suggest the Signature package. It photographs beautifully.'],
    invest: ['Essential', 'investment', 'For a rental, we suggest the Essential package. Durable and great value.'],
    dev: ['Prestige', 'developer', 'For a new development, we suggest the Prestige package.']
  };
  document.querySelectorAll('[data-quiz]').forEach(qz => {
    const steps = [...qz.querySelectorAll('.qstep')], bar = qz.querySelector('.qbar span'), res = qz.querySelector('.qres');
    let score, use, first, cur;
    const show = i => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); bar.style.width = (i / steps.length * 100) + '%'; };
    const reset = () => { score = { warm: 0, coastal: 0, classic: 0, luxe: 0 }; use = 'live'; first = null; cur = 0; res.hidden = true; qz.querySelectorAll('.qopt').forEach(o => o.classList.remove('pick')); show(0); };
    const finish = () => {
      bar.style.width = '100%'; steps.forEach(s => s.classList.remove('on'));
      let best = first || 'warm', max = -1;
      Object.keys(score).forEach(k => { if (score[k] > max || (score[k] === max && k === first)) { max = score[k]; best = k; } });
      const s = STY[best], u = USE[use];
      const img = res.querySelector('img'); img.src = 'images/' + s[1]; img.alt = s[0] + ' style interior';
      res.querySelector('h3').textContent = s[0]; res.querySelector('.qd').textContent = s[2]; res.querySelector('.qp').textContent = u[2];
      res.querySelector('.qgo').href = `contact.html?style=${encodeURIComponent(s[0])}&package=${u[0]}&service=${u[1]}#builder`;
      res.hidden = false;
    };
    qz.querySelectorAll('.qopt').forEach(o => o.addEventListener('click', () => {
      const v = o.dataset.v; o.classList.add('pick');
      if (v in score) { score[v]++; if (!first) first = v; } else use = v;
      setTimeout(() => { cur++; cur < steps.length ? show(cur) : finish(); }, 260);
    }));
    qz.querySelector('.qagain').addEventListener('click', reset);
    reset();
  });

  /* ---------- package builder ---------- */
  document.querySelectorAll('[data-builder]').forEach(f => {
    const steps = [...f.querySelectorAll('.bstep')], bar = f.querySelector('.bbar span'), err = f.querySelector('.berr');
    const back = f.querySelector('.bback'), next = f.querySelector('.bnext'), send = f.querySelector('.bsend');
    let cur = 0; f.classList.add('js');
    const qs = new URLSearchParams(location.search);
    const pick = (name, val) => { if (!val) return; f.querySelectorAll(`input[name="${name}"]`).forEach(i => { if (i.value === val) i.checked = true; }); };
    pick('style', qs.get('style')); pick('package', qs.get('package')); pick('property', qs.get('service'));
    const valid = i => {
      const s = steps[i]; let ok = true;
      s.querySelectorAll('input[required]').forEach(inp => {
        if (inp.type === 'radio') { if (!s.querySelector(`input[name="${inp.name}"]:checked`)) ok = false; }
        else if (!inp.checkValidity()) ok = false;
      });
      return ok;
    };
    const show = i => {
      cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i));
      bar.style.width = ((i + 1) / steps.length * 100) + '%';
      back.style.visibility = i === 0 ? 'hidden' : 'visible';
      next.hidden = i === steps.length - 1; send.hidden = i !== steps.length - 1; err.textContent = '';
    };
    const summary = () => {
      const g = n => f.querySelector(`input[name="${n}"]:checked`);
      const p = g('property'), b = g('bedrooms'), k = g('package'), st = g('style'), parts = [];
      if (p) parts.push(p.nextElementSibling.textContent);
      if (b) parts.push(b.nextElementSibling.textContent);
      if (k) parts.push(k.value + ' package');
      if (st && st.value !== 'Not sure yet') parts.push(st.value + ' style');
      const ex = f.querySelectorAll('input[name="extras"]:checked').length;
      if (ex) parts.push(ex + (ex === 1 ? ' extra' : ' extras'));
      f.querySelector('.bsum-t').textContent = parts.length ? parts.join(' · ') : 'Make your choices above.';
      let price = '';
      if (k) { const n = (+k.dataset.price).toLocaleString('en-AU'); price = (b && b.value !== '1') ? `From $${n} for one bedroom. Your home is quoted on its floor plan.` : `From $${n}${k.value === 'Prestige' ? '+' : ''}`; }
      f.querySelector('.bsum-p').textContent = price;
    };
    f.addEventListener('change', summary);
    f.addEventListener('click', e => {
      const t = e.target;
      if (t.tagName === 'INPUT' && t.type === 'radio' && cur < steps.length - 2) { const at = cur; setTimeout(() => { if (cur === at && valid(cur)) show(cur + 1); }, 280); }
    });
    next.addEventListener('click', () => { if (valid(cur)) show(cur + 1); else err.textContent = 'Please choose an option to continue.'; });
    back.addEventListener('click', () => { if (cur > 0) show(cur - 1); });
    f.addEventListener('submit', e => { if (!valid(cur)) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = 'Please add your name and a valid email.'; } });
    summary(); show(0);
  });

  /* ---------- forms: delivered by FormSubmit to the inbox, with an email fallback ---------- */
  const EMAIL = 'hello@furnishco.com.au';
  /* Klaviyo newsletter list: fill in the public site ID (6 characters) and the list ID to switch it on */
  const KLAVIYO = { company: 'XzT8r8', list: 'X8HQxD' };
  async function toKlaviyo(email) {
    const r = await fetch('https://a.klaviyo.com/client/subscriptions?company_id=' + KLAVIYO.company, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/vnd.api+json', 'revision': '2024-10-15' },
      body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: 'furnishco.com.au footer', profile: { data: { type: 'profile', attributes: { email } } } }, relationships: { list: { data: { type: 'list', id: KLAVIYO.list } } } } })
    });
    return r.status === 202 || r.ok;
  }
  document.querySelectorAll('form[data-netlify]').forEach(f => {
    f.addEventListener('submit', async e => {
      if (e.defaultPrevented) return;
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const btn = f.querySelector('[type="submit"]:not([hidden])') || f.querySelector('[type="submit"]');
      const label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      const data = new FormData(f);
      let ok = false;
      if (data.get('bot-field')) { location.href = 'thanks.html'; return; }
      const payload = {};
      data.forEach((v, k) => { if (!['form-name', 'bot-field'].includes(k) && String(v).trim()) payload[k] = payload[k] ? payload[k] + ', ' + v : v; });
      payload._subject = f.getAttribute('name') === 'newsletter' ? 'Newsletter sign up, furnishco.com.au' : 'New package enquiry, furnishco.com.au';
      payload._template = 'table'; payload._captcha = 'false';
      if (typeof window.gtag === 'function') window.gtag('event', f.getAttribute('name') === 'newsletter' ? 'sign_up' : 'generate_lead', { form_name: f.getAttribute('name') });
      /* send everything at once; keepalive lets the requests finish after the page moves on */
      const KA = { keepalive: true };
      const tasks = [];
      const isNews = f.getAttribute('name') === 'newsletter';
      if (f.getAttribute('name') === 'package-builder' && KLAVIYO.company) {
        const pick = n => { const i = f.querySelector('input[name="' + n + '"]:checked'); return i ? ((i.closest('label') && i.closest('label').querySelector('span,b')) ? i.closest('label').querySelector('span,b').textContent.trim() : i.value) : ''; };
        const extras = [...f.querySelectorAll('input[name="extras"]:checked')].map(i => i.closest('label').querySelector('span').textContent.trim()).join(', ');
        const name = String(data.get('name') || '').trim();
        const email = String(data.get('email') || '').trim();
        const props = { property: pick('property'), bedrooms: pick('bedrooms'), package: pick('package'), style: pick('style'), extras: extras, suburb: String(data.get('suburb') || ''), move_in: String(data.get('date') || ''), phone: String(data.get('phone') || ''), message: String(data.get('message') || ''), first_name: name.split(' ')[0] };
        tasks.push(fetch('https://a.klaviyo.com/client/events?company_id=' + KLAVIYO.company, Object.assign({
          method: 'POST', headers: { 'Content-Type': 'application/vnd.api+json', 'revision': '2024-10-15' },
          body: JSON.stringify({ data: { type: 'event', attributes: { properties: props, metric: { data: { type: 'metric', attributes: { name: 'Submitted Enquiry' } } }, profile: { data: { type: 'profile', attributes: { email, first_name: name.split(' ')[0], last_name: name.split(' ').slice(1).join(' '), properties: { 'Enquiry package': props.package, 'Enquiry style': props.style, 'Property type': props.property, 'Suburb': props.suburb } } } } } } })
        }, KA)).catch(() => null));
        if (data.get('updates') && KLAVIYO.list) tasks.push(toKlaviyo(email).catch(() => null));
      }
      if (isNews && KLAVIYO.company && KLAVIYO.list) {
        tasks.push(toKlaviyo(String(data.get('email') || '').trim()).catch(() => false));
      } else if (!KLAVIYO.company) {
        tasks.push(fetch('https://formsubmit.co/ajax/' + EMAIL, Object.assign({ method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) }, KA)).catch(() => null));
      }
      if (!navigator.onLine) {
        const lines = [];
        data.forEach((v, k) => { if (!['form-name', 'bot-field'].includes(k) && String(v).trim()) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ': ' + v); });
        location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(isNews ? 'Newsletter sign up' : 'New package enquiry') + '&body=' + encodeURIComponent(lines.join('\n'));
        return;
      }
      /* give the requests a moment to leave, then show the thank you page */
      await Promise.race([Promise.all(tasks), new Promise(r => setTimeout(r, 900))]);
      location.href = isNews ? 'thanks.html?subscribed=1' : 'thanks.html';
      if (btn) setTimeout(() => { btn.disabled = false; btn.textContent = label; }, 2000);
    });
  });
}