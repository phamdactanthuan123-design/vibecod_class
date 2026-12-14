(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Preloader */
  const finish = () => {
    $('#preloader').classList.add('done');
    document.body.classList.add('loaded');
  };
  window.addEventListener('load', () => setTimeout(finish, 2000));
  setTimeout(finish, 4500); // an toàn nếu ảnh tải chậm

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.matches('.stat')) countUp($('b', e.target));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .reveal-img').forEach(el => io.observe(el));

  /* Counter */
  function countUp(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', dur = 2000, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Scroll: progress, navbar, parallax, back-to-top */
  const nav = $('#nav'), bar = $('#progress'), toTop = $('#toTop');
  const par = $$('.parallax'), parIn = $$('.parallax-in');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (y / h * 100) + '%';
    nav.classList.toggle('scrolled', y > 60);
    toTop.classList.toggle('show', y > 700);
    if (!reduce) {
      par.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -(+el.dataset.speed || .2)}px,0)`;
      });
      parIn.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.transform = `translate3d(0,${(r.top - innerHeight / 2) * -0.06}px,0)`;
      });
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  burger.onclick = () => { burger.classList.toggle('open'); menu.classList.toggle('open'); };
  $$('#menu a').forEach(a => a.onclick = () => { burger.classList.remove('open'); menu.classList.remove('open'); });

  /* Cursor glow */
  const glow = $('#cursorGlow');
  addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

  /* 3D tilt on cards */
  if (matchMedia('(hover:hover)').matches && !reduce) {
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px)`;
      });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
  }

  /* Testimonial slider */
  const slides = $$('.slide'), dots = $$('#dots button');
  let cur = 0, timer;
  const go = i => {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('active', k === cur));
    dots.forEach((d, k) => d.classList.toggle('on', k === cur));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 5500); };
  dots.forEach((d, i) => d.onclick = () => { go(i); auto(); });
  auto();

  /* Form */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('#formMsg');
    msg.textContent = '✦ Cảm ơn quý khách! Bộ mẫu thử sẽ được gửi tới ' + $('#email').value;
    e.target.reset();
  });

  /* Gold sparkles canvas */
  const cv = $('#sparkles'), ctx = cv.getContext('2d');
  let W, H, ps = [];
  const resize = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; };
  resize(); addEventListener('resize', resize);
  const mk = () => ({ x: Math.random() * W, y: H + 10, r: Math.random() * 2 + .4, v: Math.random() * .6 + .2, a: Math.random(), p: Math.random() * 6, s: Math.random() * .02 + .01 });
  for (let i = 0; i < 70; i++) { const p = mk(); p.y = Math.random() * H; ps.push(p); }
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p, i) => {
      p.y -= p.v; p.p += p.s; p.x += Math.sin(p.p) * .4;
      const a = (Math.sin(p.p * 2) * .5 + .5) * .8;
      ctx.beginPath(); ctx.fillStyle = `rgba(245,224,138,${a})`;
      ctx.shadowColor = '#d4af37'; ctx.shadowBlur = 8;
      ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      if (p.y < -10) ps[i] = mk();
    });
    if (!reduce) requestAnimationFrame(draw);
  })();
})();
