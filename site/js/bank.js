// Central Bank Challenge: steer inflation to 4% using one interest rate.
// The rate you set this quarter only bites NEXT quarter, so plan ahead.
{
  const root = $('#bank-game');
  const P = { target: 4, neutral: 1.5, persistence: 0.75, sensitivity: 0.4, phillips: 0.25, okun: 0.5, natural: 6, quarters: 12 };
  const SHOCKS = [
    { text: 'Oil price spike: inflation jumps 1 point.', pi: 1, y: 0 },
    { text: 'Good monsoon: food gets cheaper, inflation falls 0.7 points.', pi: -0.7, y: 0 },
    { text: 'Global slowdown: demand for our exports drops.', pi: 0, y: -1 },
    { text: 'Investment boom: businesses are spending.', pi: 0, y: 0.8 }
  ];
  let s, history, over;

  function reset() {
    s = { quarter: 0, inflation: 6.5, gap: 1, unemployment: 5.5, rate: 6 };
    history = [{ ...s }];
    over = null;
    $('#rate').value = 6;
    $('#bank-news').textContent = 'You’ve just taken over. Inflation is 6.5% and climbing. The target is 4%.';
    draw();
  }

  function nextQuarter() {
    if (over) return reset();
    const shock = Math.random() < 0.3 ? SHOCKS[Math.floor(Math.random() * 4)] : { text: 'No surprises this quarter.', pi: 0, y: 0 };
    // Real interest rate: what borrowing costs after inflation.
    const real = s.rate - s.inflation;
    // A high real rate makes people borrow and spend less, so demand (the gap) falls.
    const gap = clamp(P.persistence * s.gap - P.sensitivity * (real - P.neutral) + shock.y, -6, 6);
    // When demand is strong, prices rise faster (the Phillips curve).
    const inflation = s.inflation + P.phillips * s.gap + shock.pi;
    s = {
      quarter: s.quarter + 1, inflation, gap,
      // When demand is weak, firms hire fewer people (Okun's law).
      unemployment: P.natural - P.okun * gap,
      rate: +$('#rate').value
    };
    history.push({ ...s });
    let news = shock.text;

    if (s.inflation > 12 || s.unemployment > 10) {
      over = 'Crisis';
      news = s.inflation > 12 ? 'Crisis! Inflation is above 12% and money is losing its value.' : 'Crisis! More than one worker in ten is out of a job.';
    } else if (s.quarter === P.quarters) {
      const last4 = history.slice(-4).reduce((t, h) => t + h.inflation, 0) / 4;
      const won = last4 >= 2 && last4 <= 6 && Math.max(...history.map(h => h.unemployment)) <= 9;
      // Lose points for missing the target, and for unemployment above 7%.
      const penalty = history.slice(1).reduce((t, h) => t + 2 * Math.abs(h.inflation - 4) + 3 * Math.max(0, h.unemployment - 7), 0);
      over = won ? 'Steady hands' : 'Missed the target';
      news = `${over}. Inflation averaged ${last4.toFixed(1)}% over your last year. Score: ${Math.round(Math.max(0, 100 - penalty))} out of 100. ` +
        (won ? 'You acted early and didn’t overreact.' : 'It’s like a shower with a slow tap: turn it too far and you scald, then freeze.');
    }
    $('#bank-news').textContent = news;
    if (over === 'Steady hands') celebrate($('#bank-news'));
    draw();
  }

  function draw() {
    $('#rate-out').textContent = (+$('#rate').value).toFixed(2) + '%';
    $('#rate').style.setProperty('--fill', $('#rate').value / 15 * 100 + '%');
    $('#rate').disabled = !!over;
    $('#b-inf').textContent = s.inflation.toFixed(1) + '%';
    $('#b-une').textContent = s.unemployment.toFixed(1) + '%';
    $('#b-gro').textContent = (6 + s.gap).toFixed(1) + '%';
    $('#b-q').textContent = `${s.quarter} of ${P.quarters}`;
    $('#bank-next').textContent = over ? 'Play again' : s.quarter === 0 ? 'Set rate and start' : 'Set rate, next quarter';

    const svg = $('#bank-chart'), W = Math.max(280, svg.clientWidth), H = W < 520 ? 280 : 340;
    const L = 42, R = 88, T = 14, B = 34, top = 15, bottom = -3;
    const x = q => L + q / P.quarters * (W - L - R), y = v => T + (top - clamp(v, bottom, top)) / (top - bottom) * (H - T - B);
    const line = key => history.map((h, i) => `${i ? 'L' : 'M'}${x(i)} ${y(h[key])}`).join('');
    const now = history.length - 1;
    // Keep the two end labels from sitting on top of each other.
    let yi = y(s.inflation), yr = y(s.rate);
    if (Math.abs(yi - yr) < 18) { const m = (yi + yr) / 2, up = yi <= yr ? -9 : 9; yi = m + up; yr = m - up; }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = H + 'px';
    svg.innerHTML = `<rect x="${L}" y="${y(6)}" width="${W - L - R}" height="${y(2) - y(6)}" fill="#dcf5ee"/>
      <text x="${W - R - 8}" y="${y(2) - 8}" text-anchor="end">Safe zone, 2 to 6%</text>
      ${[0, 4, 8, 12].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}%</text>`).join('')}
      ${[0, 3, 6, 9, 12].map(q => `<text x="${x(q)}" y="${H - 8}" text-anchor="middle">${q ? 'Q' + q : 'Start'}</text>`).join('')}
      <path d="${line('rate')}" fill="none" stroke="#2a2466" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="${line('inflation')}" fill="none" stroke="#ff5d73" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(now)}" cy="${y(s.rate)}" r="5" fill="#2a2466"/><circle cx="${x(now)}" cy="${y(s.inflation)}" r="8" fill="#ff5d73" stroke="#fff" stroke-width="3"/>
      <text class="strong" x="${x(now) + 13}" y="${yi + 5}" style="fill:#d42f50">Inflation</text>
      <text class="strong" x="${x(now) + 13}" y="${yr + 5}" style="fill:#2a2466">Rate</text>`;
    svg.setAttribute('aria-label', `Chart. Quarter ${s.quarter}: inflation ${s.inflation.toFixed(1)}%, interest rate ${s.rate}%.`);
  }

  $('#rate').addEventListener('input', draw);
  $('#bank-next').addEventListener('click', nextQuarter);
  reset();
  const bankWatcher = new ResizeObserver(() => requestAnimationFrame(draw));
  bankWatcher.observe(root);
}
