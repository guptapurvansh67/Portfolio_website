// Startup Stall: run a juice stand for 15 days without running out of cash.
// Same numbers as the Ideas page: ₹200 rent a day, ₹15 to make each cup.
{
  const root = $('#stall-game');
  const P = { days: 15, start: 1000, rent: 200, cupCost: 15, accuracy: 0.7, maxCups: 100, noOneBuys: 60 };
  // How many people walk past and might buy, by weather.
  const WEATHER = [
    { name: 'Rainy', base: 12, chance: 0.25 },
    { name: 'Cloudy', base: 30, chance: 0.4 },
    { name: 'Sunny', base: 50, chance: 0.35 }
  ];
  const rupees = n => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
  const priceIn = $('#s-price'), cupsIn = $('#s-cups');
  let s, history, over;

  function rollForecast() {
    let r = Math.random();
    for (let i = 0; i < WEATHER.length; i++) { if ((r -= WEATHER[i].chance) < 0) return i; }
    return WEATHER.length - 1;
  }
  // Forecasts are right 7 times in 10. When wrong, the weather is one step off.
  function actualWeather(forecast) {
    if (Math.random() < P.accuracy) return forecast;
    if (forecast === 0) return 1;
    if (forecast === 2) return 1;
    return Math.random() < 0.5 ? 0 : 2;
  }
  // The higher the price, the fewer passers-by buy. Nobody pays ₹60.
  const demand = (weather, price) =>
    Math.max(0, Math.round(WEATHER[weather].base * (P.noOneBuys - price) / (P.noOneBuys - P.cupCost) * (0.9 + Math.random() * 0.2)));

  function reset() {
    s = { day: 1, cash: P.start, forecast: rollForecast() };
    history = [];
    over = null;
    priceIn.value = 30; cupsIn.value = 25;
    $('#stall-news').textContent = `You have ₹1,000, a juice stand and 15 days. Rent is ₹200 a night and each cup costs ₹15 to make. Today’s forecast: ${WEATHER[s.forecast].name.toLowerCase()}.`;
    draw();
  }

  function openStall() {
    if (over) return reset();
    const price = +priceIn.value, cups = +cupsIn.value;
    const weather = actualWeather(s.forecast);
    const wanted = demand(weather, price), sold = Math.min(cups, wanted);
    const profit = sold * price - cups * P.cupCost - P.rent;
    s.cash += profit;
    history.push({ profit, cash: s.cash });

    const surprise = weather !== s.forecast ? ` (the forecast said ${WEATHER[s.forecast].name.toLowerCase()})` : '';
    let news = `${WEATHER[weather].name}${surprise}. ${wanted} people wanted a cup and you sold ${sold}` +
      (wanted > cups ? `, turning ${wanted - cups} away` : '') +
      (cups > sold ? `. ${cups - sold} cups went to waste` : '') +
      `. ${profit >= 0 ? 'Profit' : 'Loss'} today: ${rupees(Math.abs(profit))}.`;

    if (s.cash < 0) {
      over = 'bust';
      news = `Bust on day ${s.day}! ${news} You can’t pay the rent. Fixed costs keep coming whether you sell or not.`;
    } else if (s.day === P.days) {
      over = 'done';
      const gain = s.cash - P.start;
      news = `Season over. ${news} You finished with ${rupees(s.cash)}, ` +
        (gain > 0 ? `${rupees(gain)} more than you started with. A real profit!` : 'less than you started with. Try reading the weather more closely.');
      if (gain > 0) celebrate($('#stall-news'));
    } else {
      s.day++;
      s.forecast = rollForecast();
      news += ` Tomorrow’s forecast: ${WEATHER[s.forecast].name.toLowerCase()}.`;
    }
    $('#stall-news').textContent = news;
    draw();
  }

  function draw() {
    const price = +priceIn.value;
    // You can only make cups you can pay for this morning.
    cupsIn.max = Math.max(0, Math.min(P.maxCups, Math.floor(s.cash / P.cupCost)));
    const cups = +cupsIn.value;
    const margin = price - P.cupCost;
    for (const input of [priceIn, cupsIn]) {
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min || 1) * 100 + '%');
      input.disabled = !!over;
    }
    $('#s-price-out').textContent = '₹' + price;
    $('#s-cups-out').textContent = cups;
    $('#s-cash').textContent = rupees(s.cash);
    $('#s-day').textContent = `${Math.min(s.day, P.days)} of ${P.days}`;
    $('#s-forecast').textContent = over ? '–' : WEATHER[s.forecast].name;
    $('#s-even').textContent = margin > 0 ? `${Math.ceil(P.rent / margin)} cups` : 'Never';

    const mustSell = Math.ceil((cups * P.cupCost + P.rent) / price);
    $('#s-plan').innerHTML = `Today costs <b>${rupees(cups * P.cupCost)}</b> for cups plus <b>₹200</b> rent. ` +
      (mustSell <= cups ? `Sell <b>${mustSell}</b> of your ${cups} cups to make a profit.` : `<b>Even if you sell every cup, you lose money today.</b>`);
    $('#stall-next').textContent = over ? 'Play again' : `Open the stall for day ${s.day}`;

    // Profit (or loss) each day as bars around a zero line.
    const svg = $('#stall-chart'), W = Math.max(280, svg.clientWidth), H = W < 520 ? 250 : 300;
    const L = 58, R = 14, T = 16, B = 34;
    const top = Math.max(400, Math.ceil(Math.max(...history.map(h => Math.abs(h.profit)), 0) / 200) * 200);
    const y = v => T + (top - v) / (2 * top) * (H - T - B);
    const slot = (W - L - R) / P.days, x = i => L + i * slot;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = H + 'px';
    svg.innerHTML = `
      ${[top, top / 2, 0, -top / 2, -top].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${rupees(v)}</text>`).join('')}
      <path d="M${L} ${y(0)}H${W - R}" stroke="#14122b" stroke-width="2"/>
      ${[1, 5, 10, 15].map(d => `<text x="${x(d - 1) + slot / 2}" y="${H - 8}" text-anchor="middle">Day ${d}</text>`).join('')}
      ${history.map((h, i) => `<rect x="${x(i) + slot * 0.18}" y="${Math.min(y(0), y(h.profit))}" width="${slot * 0.64}" height="${Math.max(2, Math.abs(y(h.profit) - y(0)))}" rx="4" fill="${h.profit >= 0 ? '#22c3a6' : '#ff5d73'}"><title>Day ${i + 1}: ${rupees(h.profit)}</title></rect>`).join('')}
      ${history.length ? '' : `<text x="${(L + W - R) / 2}" y="${y(top / 2)}" text-anchor="middle" class="strong">Your daily profit will appear here</text>`}`;
    svg.setAttribute('aria-label', `Profit each day. Day ${history.length}: cash ${rupees(s.cash)}.`);
  }

  priceIn.addEventListener('input', draw);
  cupsIn.addEventListener('input', draw);
  $('#stall-next').addEventListener('click', openStall);
  reset();
  new ResizeObserver(() => requestAnimationFrame(draw)).observe(root);
}
