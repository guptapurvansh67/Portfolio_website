// Market Day: the mango stall at the top of the home page and the
// supply-and-demand chart below it. Both show the SAME market.
{
  // Demand: how many mangoes buyers want.  Qd = a - b * price
  // Supply: how many mangoes sellers bring. Qs = c + d * price
  const NEWS = {
    normal:   { a: 100, c: 10,  text: 'An ordinary day. The two lines cross at ₹30.' },
    festival: { a: 130, c: 10,  text: 'Festival in town! Buyers want 30 more mangoes at every price, so demand shifts right.' },
    harvest:  { a: 100, c: -5,  text: 'Bad harvest. Sellers have 15 fewer mangoes at every price, so supply shifts left.' },
    sellers:  { a: 100, c: 25,  text: 'New sellers arrive with 15 more mangoes at every price, so supply shifts right.' },
    rumour:   { a: 70,  c: 10,  text: 'Rumour of cheaper fruit nearby. Buyers want 30 fewer at every price, so demand shifts left.' }
  };
  const b = 2, d = 1;
  const MIN = 5, MAX = 60;
  let price = 18;
  let news = 'normal';

  const demand = p => Math.max(0, NEWS[news].a - b * p);
  const supply = p => Math.max(0, NEWS[news].c + d * p);
  // Equilibrium: the price where demand equals supply.
  const balancePrice = () => (NEWS[news].a - NEWS[news].c) / (b + d);

  // ---------- The stall picture ----------
  const scene = $('#scene');
  const SKIN = ['#8a5a3b', '#a9714b', '#6f452c', '#c08a60'];
  const CLOTHES = ['#ff5d73', '#2a2466', '#ffffff', '#2f6fb0', '#8e2f5c', '#3fa35b', '#f3643b'];
  const PEOPLE = 13, CRATES = 9;

  const mango = (x, y, i) =>
    `<g transform="translate(${x} ${y})"><g class="mango" data-mango="${i}">
      <ellipse rx="10" ry="8.5" fill="#f79a1e"/><ellipse cx="-2" cy="-2" rx="7" ry="5" fill="#ffd34d"/>
    </g></g>`;

  function crate(x, y, index) {
    let fruit = '';
    // Two rows of five mangoes peep out of each crate.
    for (let k = 0; k < 10; k++) {
      const back = k < 5;
      fruit += mango(x + 12 + (k % 5) * 14.5 + (back ? 5 : 0), y - (back ? 43 : 34), index * 10 + k);
    }
    return `<g class="crate">${fruit}
      <rect x="${x}" y="${y - 30}" width="82" height="30" rx="2" fill="#b5642c"/>
      <path d="M${x} ${y - 20}h82M${x} ${y - 10}h82" stroke="#7d3f18" stroke-width="2.5"/>
      <path d="M${x + 5} ${y - 30}v30M${x + 77} ${y - 30}v30" stroke="#d98a4b" stroke-width="5"/></g>`;
  }

  function person(i) {
    const skin = SKIN[(i * 3) % 4], cloth = CLOTHES[i % 7], long = i % 3 === 1;
    const tall = 1 + ((i * 7) % 5) * 0.03 - (i % 4 === 2 ? 0.2 : 0);
    const dark = '#231815';
    return `<g class="person" data-person="${i}"><g transform="scale(${tall})">
      <path d="M-13 0v-46h11V0zM3 0v-46h11V0z" fill="${i % 2 ? '#22323f' : '#5a3a2a'}"/>
      ${long ? `<path d="M-19-140q0-25 20-25t20 25l4 34h-48z" fill="${dark}"/>` : ''}
      <path d="M-22-34q-2-52 5-70 6-12 18-12t18 12q7 18 5 70z" fill="${cloth}"/>
      <path d="M8-34q10-38 4-80 5 3 7 10 7 18 5 70z" fill="#14122b" opacity=".16"/>
      <rect x="-6" y="-124" width="13" height="14" fill="${skin}"/>
      <ellipse cx="0" cy="-138" rx="17" ry="19" fill="${skin}"/>
      <path d="M-18-139q-3-22 18-22t18 20q-8-9-18-9-13 0-18 11z" fill="${dark}"/>
      <circle cx="-9" cy="-137" r="2.2" fill="${dark}"/><circle cx="2" cy="-137" r="2.2" fill="${dark}"/>
      <path class="smile" d="M-10-129q6 6 12 0" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>
      <path class="frown" d="M-10-126q6-6 12 0" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M14-104q8 22-14 34" fill="none" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
      <g class="held"><ellipse cx="-6" cy="-72" rx="11" ry="9.5" fill="#f79a1e"/><ellipse cx="-8" cy="-74" rx="7" ry="5" fill="#ffd34d"/></g>
    </g></g>`;
  }

  let layout;
  function buildScene() {
    const small = window.innerWidth < 720;
    if (layout && layout.small === small) return;
    const W = small ? 560 : 1240;
    const cols = small ? 3 : 4;
    const stallW = cols * 90 + 24;
    const x0 = small ? 6 : 20;
    const floor = 378;
    layout = { small, queueFrom: x0 + stallW + (small ? 42 : 60), queueTo: W - (small ? 26 : 50), floor };
    scene.setAttribute('viewBox', `0 0 ${W} 400`);

    // Far rooftops, wide enough to fill very big screens
    let roofs = '';
    for (let x = -900, i = 0; x < W + 900; i++) {
      const w = 80 + (i * 37) % 70, h = 70 + (i * 53) % 95;
      roofs += `<rect x="${x}" y="${330 - h}" width="${w}" height="${h}"/>`;
      if (i % 4 === 1) roofs += `<path d="M${x + 8} ${331 - h}q0-40 ${w / 2 - 8}-52q${w / 2 - 8} 12 ${w / 2 - 8} 52z"/>`;
      if (i % 4 === 3) roofs += `<path d="M${x + 14} ${330 - h}v-12h-4v-24h34v24h-4v12z"/>`;
      x += w - 1;
    }

    // Striped awning with a scalloped edge
    const stripe = 30, n = Math.round((stallW + 24) / stripe), ax = x0 - 12;
    let awning = '';
    for (let i = 0; i < n; i++) {
      const x = ax + i * stripe, inset = v => ax + 22 + (v - ax) * (n * stripe - 44) / (n * stripe);
      awning += `<path d="M${inset(x)} 52H${inset(x + stripe)}L${x + stripe} 108q0 18-15 18t-15-18z" fill="${i % 2 ? '#fff' : '#ff5d73'}"/>`;
    }

    let crates = '';
    for (let i = CRATES - 1; i >= 0; i--) {
      const row = Math.floor(i / cols);
      crates += crate(x0 + 14 + (i % cols) * 90, floor - row * 45, i);
    }

    const vx = x0 + stallW / 2, sign = x0 + stallW + (small ? 70 : 78);
    let people = '';
    for (let i = PEOPLE - 1; i >= 0; i--) people += person(i);

    scene.innerHTML = `
      <circle cx="${small ? 440 : 900}" cy="150" r="${small ? 150 : 190}" fill="#ffd27a" opacity=".22"/>
      <circle cx="${small ? 440 : 900}" cy="150" r="${small ? 92 : 118}" fill="#ffd27a"/>
      <g fill="#3b2f9e" opacity=".55">${roofs}</g>
      <rect x="-900" y="328" width="${W + 1800}" height="80" fill="#2a2466"/>
      <rect x="-900" y="328" width="${W + 1800}" height="7" fill="#3a3290"/>
      <path d="M${x0 + 4} 100h${stallW - 8}v278h-${stallW - 8}z" fill="#16123a"/>
      <g><path d="M${vx - 42} 290q-4-90 42-94 46 4 42 94v88h-84z" fill="#3fa35b"/>
        <path d="M${vx + 14} 198q32 12 28 92v88h-18v-88q2-60-10-92z" fill="#14122b" opacity=".18"/>
        <rect x="${vx - 8}" y="184" width="16" height="18" fill="#a9714b"/>
        <ellipse cx="${vx}" cy="168" rx="21" ry="23" fill="#a9714b"/>
        <path d="M${vx - 25} 160q-2-28 25-28t25 28q-25-11-50 0z" fill="#fff"/>
        <path d="M${vx - 25} 160q25-11 50 0l1 6q-26-10-52 0z" fill="#ff5d73"/>
        <circle cx="${vx - 7}" cy="168" r="2.4" fill="#231815"/><circle cx="${vx + 8}" cy="168" r="2.4" fill="#231815"/>
        <path d="M${vx - 13} 173q5 7 13 2 8 5 13-2" stroke="#231815" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${vx - 5} 182q5 4 10 0" stroke="#231815" stroke-width="2" fill="none" stroke-linecap="round"/></g>
      <path d="M${x0} 100v280M${x0 + stallW} 100v280" stroke="#7d3f18" stroke-width="9"/>
      ${crates}
      ${awning}
      <g><path d="M${x0 + stallW} 84h${sign - x0 - stallW + 40}M${sign - 30} 84v18M${sign + 30} 84v18" stroke="#7d3f18" stroke-width="5" fill="none"/>
        <g class="sign"><rect x="${sign - 56}" y="100" width="112" height="76" rx="6" fill="#fff"/>
        <rect x="${sign - 51}" y="105" width="102" height="66" rx="3" fill="none" stroke="#ff5d73" stroke-width="3"/>
        <text id="sign-price" x="${sign}" y="146" text-anchor="middle" font-size="38" font-weight="800" fill="#14122b"></text>
        <text x="${sign}" y="164" text-anchor="middle" font-size="15" font-weight="600" fill="#14122b">each</text></g></g>
      <g id="queue">${people}</g>`;
    drawScene();
  }

  function drawScene() {
    if (!layout) return;
    const qd = demand(price), qs = supply(price), traded = Math.min(qd, qs);
    const queue = Math.round(qd / 10);          // each person stands for 10 buyers
    let served = Math.round(traded / 10);
    if (qd - qs >= 5 && served === queue) served--; // always show a shortage

    $('#sign-price').textContent = '₹' + price;
    $$('[data-mango]', scene).forEach(m => {
      const i = +m.dataset.mango;
      m.classList.toggle('off', i >= qs);
    });
    $$('.crate', scene).forEach((c, k) => c.classList.toggle('off', (CRATES - 1 - k) * 10 >= qs));

    const room = layout.queueTo - layout.queueFrom;
    const gap = Math.min(64, room / Math.max(1, queue - 1));
    $$('[data-person]', scene).forEach(el => {
      const i = +el.dataset.person, here = i < queue;
      const x = here ? layout.queueFrom + i * gap : layout.queueTo + 1000;
      el.style.transform = `translate(${x}px, ${layout.floor + (i % 2) * 8}px)`;
      el.classList.toggle('away', !here);
      el.classList.toggle('sad', i >= served);
    });
    scene.setAttribute('aria-label',
      `A mango stall selling at ₹${price}. ${qd} people want a mango and ${qs} mangoes are on the stall.`);
  }

  function verdict() {
    const qd = demand(price), qs = supply(price), gap = Math.abs(qd - qs);
    if (gap === 0) return ['Everyone’s happy', `All ${qd} buyers get a mango and none are left over. That’s equilibrium.`];
    if (qd > qs) return ['Shortage', `${qd} people want a mango but there are only ${qs}. ${gap} go home with nothing. Try a higher price.`];
    return ['Surplus', `${qs} mangoes are waiting but only ${qd} people will pay. ${gap} are left over. Try a lower price.`];
  }

  // ---------- The chart ----------
  const chart = $('#curves');
  let plot; // remembers the scales so that dragging can use them
  function drawChart() {
    const W = Math.max(300, chart.clientWidth), H = W < 520 ? 340 : 430;
    const L = 46, R = 18, T = 34, B = 46, maxQ = 130, maxP = 65;
    const x = q => L + q / maxQ * (W - L - R), y = p => H - B - p / maxP * (H - T - B);
    plot = { H, T, B, maxP };
    const n = NEWS[news], qd = demand(price), qs = supply(price);
    const pStar = balancePrice(), qStar = demand(pStar);
    const demandLine = a => { const p0 = Math.max(0, (a - maxQ) / b), p1 = Math.min(maxP, a / b); return `M${x(a - b * p0)} ${y(p0)}L${x(a - b * p1)} ${y(p1)}`; };
    const supplyLine = c => { const p0 = Math.max(0, -c / d); return `M${x(c + d * p0)} ${y(p0)}L${x(c + d * maxP)} ${y(maxP)}`; };
    const short = qd > qs;

    chart.setAttribute('viewBox', `0 0 ${W} ${H}`);
    chart.style.height = H + 'px';
    chart.innerHTML = `
      ${[0, 20, 40, 60].map(p => `<path class="grid" d="M${L} ${y(p)}H${W - R}"/><text x="${L - 8}" y="${y(p) + 5}" text-anchor="end">₹${p}</text>`).join('')}
      ${[0, 40, 80, 120].map(q => `<text x="${x(q)}" y="${H - B + 22}" text-anchor="middle">${q}</text>`).join('')}
      <text x="${L}" y="${T - 16}" class="strong">Price</text>
      <text x="${W - R}" y="${H - 6}" text-anchor="end" class="strong">Number of mangoes</text>
      ${n.a !== 100 ? `<path class="ghost" d="${demandLine(100)}"/>` : ''}
      ${n.c !== 10 ? `<path class="ghost" d="${supplyLine(10)}"/>` : ''}
      <path d="${demandLine(n.a)}" stroke="#ff5d73" stroke-width="5" stroke-linecap="round"/>
      <path d="${supplyLine(n.c)}" stroke="#2a2466" stroke-width="5" stroke-linecap="round"/>
      <text x="${x(demand(3)) + 10}" y="${y(3) - 8}" class="strong" style="fill:#d42f50" ${demand(3) > 105 ? `text-anchor="end" dx="-24"` : ''}>Demand</text>
      <text x="${x(supply(62)) + 12}" y="${y(62) + 6}" class="strong" style="fill:#2a2466">Supply</text>
      <path d="M${L} ${y(price)}H${W - R}" stroke="#14122b" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
      ${qd !== qs ? `<path d="M${x(Math.min(qd, qs))} ${y(price)}H${x(Math.max(qd, qs))}" stroke="${short ? '#ff5d73' : '#f08a1d'}" stroke-width="12" opacity=".45"/>` : ''}
      <circle cx="${x(qStar)}" cy="${y(pStar)}" r="10" fill="#ffb238" stroke="#14122b" stroke-width="3"/>
      <g class="handle" transform="translate(${W - R - 30} ${y(price)})"><rect x="-30" y="-17" width="60" height="34" rx="17" fill="#14122b"/><text text-anchor="middle" y="6" style="fill:#fff" class="strong">₹${price}</text></g>`;
  }

  // Drag up and down on the chart to change the price.
  function priceFromPointer(e) {
    const box = chart.getBoundingClientRect();
    const y = e.clientY - box.top;
    setPrice((plot.H - plot.B - y) / (plot.H - plot.T - plot.B) * plot.maxP);
  }
  chart.addEventListener('pointerdown', e => { chart.setPointerCapture(e.pointerId); priceFromPointer(e); });
  chart.addEventListener('pointermove', e => { if (chart.hasPointerCapture(e.pointerId)) priceFromPointer(e); });

  // ---------- Putting it together ----------
  const sliders = $$('[data-price]');
  let wasBalanced = false;
  function update() {
    const [title, text] = verdict();
    // A little party the moment you find the balance price.
    const balanced = demand(price) === supply(price);
    if (balanced && !wasBalanced) $$('[data-verdict]').forEach(v => celebrate(v));
    wasBalanced = balanced;
    for (const s of sliders) {
      s.value = price;
      s.style.setProperty('--fill', (price - MIN) / (MAX - MIN) * 100 + '%');
      s.setAttribute('aria-valuetext', `₹${price}. ${title}`);
    }
    $$('[data-price-out]').forEach(o => { o.textContent = '₹' + price; });
    $$('[data-verdict]').forEach(v => {
      v.dataset.kind = title;
      $('b', v).textContent = title;
      $('span', v).textContent = text;
    });
    $('#news-text').textContent = NEWS[news].text;
    $('#balance').textContent = '₹' + balancePrice();
    $$('[data-news]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.news === news));
    drawScene();
    drawChart();
  }
  function setPrice(p) { price = clamp(Math.round(p), MIN, MAX); update(); }

  sliders.forEach(s => s.addEventListener('input', () => setPrice(+s.value)));
  $$('[data-news]').forEach(btn => btn.addEventListener('click', () => { news = btn.dataset.news; update(); }));

  buildScene();
  update();
  const chartWatcher = new ResizeObserver(() => requestAnimationFrame(() => { buildScene(); drawChart(); }));
  chartWatcher.observe(chart.parentElement);
}
