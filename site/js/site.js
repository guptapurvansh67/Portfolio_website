// Things every page needs: the phone menu, contact links and a few helpers.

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
