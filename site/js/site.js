// Things every page needs: the phone menu, contact links, helpers and the
// small bits of motion (scroll reveals, progress bar, confetti, card tilt).

// Small helpers used by the games too.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

// Phone menu
{
  const button = $('.menu-btn');
  const nav = $('#nav');
  button.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
  });
}

// Contact links, from js/config.js
{
  const links = [
    SITE.email && ['mailto:' + SITE.email, SITE.email],
    SITE.linkedin && [SITE.linkedin, 'LinkedIn'],
    SITE.github && [SITE.github, 'GitHub']
  ].filter(Boolean);

  for (const box of $$('[data-contact]')) {
    for (const [href, text] of links) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = text;
      if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
      box.append(a);
    }
    box.hidden = links.length === 0;
  }

  const photo = $('[data-photo]');
  if (photo && SITE.photo) {
    photo.src = SITE.photo;
    photo.hidden = false;
    $('.about').classList.add('has-photo');
  }
}

// ---------- Motion and play ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Confetti from the middle of an element. Used when you win a game.
function celebrate(el) {
  if (calm || !el) return;
  const box = el.getBoundingClientRect();
  const colours = ['#6c5ce7', '#ff5d73', '#ffb238', '#22c3a6', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.background = colours[i % colours.length];
    bit.style.left = box.left + box.width / 2 + 'px';
    bit.style.top = box.top + box.height / 2 + 'px';
    document.body.append(bit);
    const angle = Math.random() * Math.PI * 2, speed = 90 + Math.random() * 170;
    const dx = Math.cos(angle) * speed, dy = Math.sin(angle) * speed - 120;
    bit.animate([
      { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy + 260}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2, .7, .4, 1)' }).onfinish = () => bit.remove();
  }
}

// Reading progress bar and a shadow under the header once you scroll.
{
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.prepend(bar);
  const header = $('.top');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    header.classList.toggle('scrolled', scrollY > 8);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Things slide in as they scroll into view. Numbers count up, bars grow.
{
  const items = $$('.head, .isle, .games li, .turn li, .idea, .choices > div, .road li, .facts > div, .tips li, .gauges > div');
  items.forEach(el => {
    el.classList.add('reveal');
    el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) % 8 * 70 + 'ms');
  });
  const countUp = dt => {
    const end = parseFloat(dt.textContent);
    if (calm || !end) return;
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 900);
      dt.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      $$('dt', e.target).forEach(countUp);
      seen.unobserve(e.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => seen.observe(el));
}

// Game cards lean towards the pointer.
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  for (const card of $$('.games li')) {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-6px)`;
      card.style.setProperty('--gx', (x + 0.5) * 100 + '%');
      card.style.setProperty('--gy', (y + 0.5) * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }
}
