// Two-Island Trade: Big Island is better at everything, yet trade helps both.
// Same numbers as the Ideas page: a fish costs Big Island ½ coconut
// and Small Island 2 coconuts.
{
  const HOURS = 10;
  const ISLES = {
    big:   { name: 'Big Island',   fish: 6, coco: 3 },
    small: { name: 'Small Island', fish: 1, coco: 2 }
  };
  // On their own, each island splits its day in half.
  const made = (k, fishHours) => ({ fish: ISLES[k].fish * fishHours, coco: ISLES[k].coco * (HOURS - fishHours) });
  const ALONE = { big: made('big', 5), small: made('small', 5) };
  let wasWin = false;

  const card = k => `
    <h3>${ISLES[k].name}</h3>
    <p class="rate">Each hour: <b>${ISLES[k].fish} fish</b> or <b>${ISLES[k].coco} coconuts</b>.<br>So one fish costs it <b>${k === 'big' ? '½ coconut' : '2 coconuts'}</b>.</p>
    <label class="slide" for="t-${k}"><span>Hours fishing <output id="t-${k}-out" for="t-${k}"></output></span>
      <input type="range" id="t-${k}" min="0" max="${HOURS}" step="1" value="5"></label>
    <p class="made" id="t-${k}-made"></p>
    <div class="cmp" id="t-${k}-cmp"></div>`;
  $('[data-isle=big]').innerHTML = card('big');
  $('[data-isle=small]').innerHTML = card('small');

  const inputs = $$('#trade input[type=range]');
  const val = id => +$('#' + id).value;

  function compare(k, now) {
    const row = (good, label, colour) => {
      const before = ALONE[k][good], after = now[good], change = after - before;
      const tag = change > 0 ? `<em class="up">+${change}</em>` : change < 0 ? `<em class="down">−${-change}</em>` : '<em>same</em>';
      return `<div><span>${label}: ${before} on its own → <b>${after}</b> ${tag}</span>
        <i style="--w:${before / 60 * 100}%"></i><i style="--w:${after / 60 * 100}%;--c:${colour}"></i></div>`;
    };
    return row('fish', 'Fish', '#6c5ce7') + row('coco', 'Coconuts', '#ffb238');
  }

  function draw() {
    const big = made('big', val('t-big')), small = made('small', val('t-small'));
    // Small Island sends coconuts; Big Island pays in fish.
    const coconutsIn = $('#t-coco');
    coconutsIn.max = small.coco;
    const coconuts = Math.min(val('t-coco'), small.coco), rate = val('t-rate');
    const fish = Math.min(Math.round(coconuts * rate), big.fish);
    const end = {
      big: { fish: big.fish - fish, coco: big.coco + coconuts },
      small: { fish: small.fish + fish, coco: small.coco - coconuts }
    };

    for (const input of inputs) input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min || 1) * 100 + '%');
    for (const k of ['big', 'small']) {
      const m = k === 'big' ? big : small;
      $(`#t-${k}-out`).textContent = `${val('t-' + k)} of ${HOURS}`;
      $(`#t-${k}-made`).textContent = `Makes ${m.fish} fish and ${m.coco} coconuts`;
      $(`#t-${k}-cmp`).innerHTML = compare(k, end[k]);
    }
    $('#t-coco-out').textContent = coconuts;
    $('#t-rate-out').textContent = rate.toFixed(2).replace(/\.?0+$/, '');
    $('#t-send').textContent = `${coconuts} coconut${coconuts === 1 ? '' : 's'}`;
    $('#t-get').textContent = `${fish} fish`;

    const better = k => end[k].fish >= ALONE[k].fish && end[k].coco >= ALONE[k].coco &&
      end[k].fish + end[k].coco > ALONE[k].fish + ALONE[k].coco;
    const win = better('big') && better('small');
    const total = { fish: big.fish + small.fish, coco: big.coco + small.coco };
    let note;
    if (win) {
      note = `Both islands win! Together they made ${total.fish} fish and ${total.coco} coconuts, more than the 35 and 25 they managed alone. Each did what it gives up least to do, then they swapped.`;
    } else if (val('t-small') > 0) {
      note = 'Each fish costs Small Island 2 coconuts but Big Island only ½. Who should do the fishing, and who should gather coconuts?';
    } else if (coconuts === 0) {
      note = 'Now trade. Slide how many coconuts Small Island sends, and how many fish Big Island pays for each one.';
    } else if (rate < 0.5) {
      note = 'That price is a bad deal for Small Island: it could catch its own fish for 2 coconuts each. Raise the price.';
    } else if (rate > 2) {
      note = 'That price is a bad deal for Big Island: it could gather its own coconuts for 2 fish each. Lower the price.';
    } else {
      note = 'Close! Adjust the hours or the amount traded so that both islands end up with at least as much of everything as before.';
    }
    const box = $('#trade-news');
    box.textContent = note;
    box.classList.toggle('good', win);
    if (win && !wasWin) celebrate(box);
    wasWin = win;
  }

  inputs.forEach(input => input.addEventListener('input', draw));
  draw();
}
