// Factory Flow: split a daily budget between workers and machines.
// Same formula as the Ideas page: toys = 10 × √(workers × machines).
{
  const root = $('#factory-game');
  const BUDGET = 1200, WORKER = 60, MAX = 20;
  const ORDERS = [
    { machine: 120, note: 'Order 1. Workers cost ₹60 a day and machines ₹120. Spend your ₹1,200 to make as many toys as you can.' },
    { machine: 60, note: 'Order 2. A machine sale! Machines now cost ₹60, the same as a worker. Does your best plan change?' },
    { machine: 240, note: 'Order 3. Machines are scarce and cost ₹240 a day. Workers still cost ₹60.' }
  ];
  const toys = (w, m) => 10 * Math.sqrt(w * m);
  const one = n => (Math.round(n * 10) / 10).toLocaleString('en-IN');
  const ICON = {
    worker: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8z"/>',
    machine: '<path d="M10 2h4l.6 3 2.2 1.3 2.9-1 2 3.4-2.3 2v2.6l2.3 2-2 3.4-2.9-1-2.2 1.3L14 22h-4l-.6-3-2.2-1.3-2.9 1-2-3.4 2.3-2v-2.6l-2.3-2 2-3.4 2.9 1L9.4 5z"/><circle cx="12" cy="12" r="3.2" fill="#fff"/>'
  };
  let round, w, m, ran, scores;

  const price = () => ORDERS[round].machine;
  const spent = (ww = w, mm = m) => ww * WORKER + mm * price();
  function best() {
    let top = { w: 0, m: 0, out: 0 };
    for (let a = 0; a <= MAX; a++) for (let b = 0; b <= MAX; b++) {
      if (spent(a, b) <= BUDGET && toys(a, b) > top.out) top = { w: a, m: b, out: toys(a, b) };
    }
    return top;
  }

  $('#factory-plan').innerHTML = ['worker', 'machine'].map(k => `
    <div class="job"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${ICON[k]}</svg></i>
      <div><b>${k === 'worker' ? 'Workers' : 'Machines'}</b><small id="f-${k}-note"></small></div>
      <button type="button" data-f="${k}" data-step="-1" aria-label="One ${k} less">−</button>
      <output id="f-${k}"></output>
      <button type="button" data-f="${k}" data-step="1" aria-label="One ${k} more">+</button></div>`).join('');

  function start(r) {
    round = r; w = 4; m = 2; ran = false;
    if (r === 0) scores = [];
    $('#factory-news').textContent = ORDERS[r].note;
    draw();
  }

  function run() {
    if (ran) return round === ORDERS.length - 1 ? start(0) : start(round + 1);
    ran = true;
    const top = best(), out = toys(w, m), pct = top.out ? Math.round(out / top.out * 100) : 0;
    scores.push(pct);
    let news = `You made ${one(out)} toys. The best split was ${top.w} workers and ${top.m} machines, for ${one(top.out)} toys. You reached ${pct}% of the best.`;
    if (round === ORDERS.length - 1) {
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      news += ` Over all three orders you averaged ${avg}%. When machines got cheaper, the best plan used more of them: spend where each rupee adds the most.`;
      if (avg >= 95) celebrate($('#factory-news'));
    } else if (pct >= 98) celebrate($('#factory-news'));
    $('#factory-news').textContent = news;
    draw();
  }

  function draw() {
    const out = toys(w, m), mp = price();
    const addW = toys(w + 1, m) - out, addM = toys(w, m + 1) - out;
    $('#f-worker').textContent = w;
    $('#f-machine').textContent = m;
    $('#f-worker-note').textContent = `₹${WORKER} each. Next one adds +${one(addW)} toys`;
    $('#f-machine-note').textContent = `₹${mp} each. Next one adds +${one(addM)} toys`;
    for (const btn of $$('[data-f]', root)) {
      const k = btn.dataset.f, step = +btn.dataset.step, n = k === 'worker' ? w : m;
      const after = k === 'worker' ? spent(w + step, m) : spent(w, m + step);
      btn.disabled = ran || n + step < 0 || n + step > MAX || (step > 0 && after > BUDGET);
    }
    $('#f-out').textContent = one(out);
    $('#f-spent').textContent = `₹${spent().toLocaleString('en-IN')}`;
    $('#f-order').textContent = `${round + 1} of ${ORDERS.length}`;
    $('#f-mprice').textContent = '₹' + mp;
    $('#factory-run').textContent = !ran ? 'Run the factory' : round === ORDERS.length - 1 ? 'Play again' : 'Next order';

    // Toys as you add workers, with your machines and with one more machine.
    const svg = $('#factory-chart'), W = Math.max(280, svg.clientWidth), H = W < 520 ? 260 : 320;
    const L = 46, R = 20, T = 18, B = 40, topY = 160;
    const x = n => L + n / MAX * (W - L - R), y = v => H - B - Math.min(v, topY) / topY * (H - T - B);
    const curve = mm => Array.from({ length: 81 }, (_, i) => i / 4).map((n, i) => `${i ? 'L' : 'M'}${x(n)} ${y(toys(n, mm))}`).join('');
    const limit = Math.floor((BUDGET - m * mp) / WORKER);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = H + 'px';
    svg.innerHTML = `
      ${[0, 40, 80, 120, 160].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
      ${[0, 5, 10, 15, 20].map(n => `<text x="${x(n)}" y="${H - 18}" text-anchor="middle">${n}</text>`).join('')}
      <text x="${W - R}" y="${H - 2}" text-anchor="end" class="strong">Workers</text>
      <text x="${L}" y="${T - 4}" class="strong">Toys</text>
      ${limit >= 0 && limit <= MAX ? `<path d="M${x(limit)} ${T}V${H - B}" stroke="#ff5d73" stroke-width="2" stroke-dasharray="4 6"/><text x="${x(limit) - 6}" y="${T + 14}" text-anchor="end" style="fill:#d42f50">Budget runs out</text>` : ''}
      ${m < MAX ? `<path d="${curve(m + 1)}" class="ghost" fill="none"/><text x="${x(MAX) - 4}" y="${y(toys(MAX, m + 1)) - 8}" text-anchor="end">${m + 1} machines</text>` : ''}
      <path d="${curve(m)}" fill="none" stroke="#6c5ce7" stroke-width="5" stroke-linecap="round"/>
      <text x="${x(MAX) - 4}" y="${y(toys(MAX, m)) + 22}" text-anchor="end" class="strong" style="fill:#4b3cc4">${m} machine${m === 1 ? '' : 's'}</text>
      <circle cx="${x(w)}" cy="${y(out)}" r="9" fill="#ffb238" stroke="#14122b" stroke-width="3"/>`;
    svg.setAttribute('aria-label', `Chart of toys made as workers are added. You have ${w} workers and ${m} machines, making ${one(out)} toys.`);
  }

  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-f]');
    if (!btn || ran) return;
    if (btn.dataset.f === 'worker') w += +btn.dataset.step; else m += +btn.dataset.step;
    draw();
  });
  $('#factory-run').addEventListener('click', run);
  start(0);
  new ResizeObserver(() => requestAnimationFrame(draw)).observe(root);
}
