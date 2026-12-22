// Island Choices: survive 7 days with only 10 hours a day.
// Same rules and numbers as the EconPlay app (Normal difficulty).
// Put <div data-island></div> on a page and the game appears there.
{
  const RULES = {
    hours: 10, days: 7, needFood: 6, needWater: 6, safeShelter: 3, stormLoss: 3,
    storm: 0.25, rain: 0.20, goodCatch: 0.10
  };
  const ICON = {
    fish: '<path d="M2 12c4-6 11-7 16-1l4-4v10l-4-4c-5 6-12 5-16-1z"/>',
    water: '<path d="M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z"/>',
    wood: '<path d="M12 2 5 11h3l-4 6h6.500v5h3v-5H20l-4-6h3z"/>',
    build: '<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;
  const JOBS = {
    fish:  { name: 'Fishing',          gives: 'food',    rate: 2, note: '+2 food an hour' },
    water: { name: 'Collecting water', gives: 'water',   rate: 3, note: '+3 water an hour' },
    wood:  { name: 'Gathering wood',   gives: 'wood',    rate: 2, note: '+2 wood an hour' },
    build: { name: 'Building shelter', gives: 'shelter', rate: 1, note: '+1 shelter, uses 2 wood' }
  };
  const KEYS = Object.keys(JOBS);

  function mount(root) {
    let s, plan;
    const start = () => { s = { day: 1, food: 6, water: 6, wood: 0, shelter: 0 }; plan = { fish: 0, water: 0, wood: 0, build: 0 }; };
    const used = () => KEYS.reduce((sum, k) => sum + plan[k], 0);
    // You can only build with wood you have, plus wood gathered today.
    const maxBuild = () => Math.floor((s.wood + 2 * plan.wood) / 2);

    root.classList.add('island');
    root.innerHTML = `
      <div class="app-bar"><b>Island Choices</b><span data-day></span></div>
      <div class="supplies">${['fish', 'water', 'wood', 'build'].map(k => `<div data-tile="${JOBS[k].gives}">${icon(k)}<b></b><span>${JOBS[k].gives}</span></div>`).join('')}</div>
      <div class="plan"><p><b>Plan your 10 hours</b><span data-left></span></p>
        ${KEYS.map(k => `<div class="job"><i>${icon(k)}</i><div><b>${JOBS[k].name}</b><small>${JOBS[k].note}</small></div>
          <button type="button" data-job="${k}" data-step="-1" aria-label="One hour less: ${JOBS[k].name}">−</button>
          <output data-hours="${k}"></output>
          <button type="button" data-job="${k}" data-step="1" aria-label="One hour more: ${JOBS[k].name}">+</button></div>`).join('')}
      </div>
      <p class="tonight" data-tonight></p>
      <button type="button" class="end-day" data-end></button>
      <div class="sheet" data-sheet hidden role="status" tabindex="-1"></div>`;

    const sheet = $('[data-sheet]', root);

    function draw() {
      const left = RULES.hours - used();
      $('[data-day]', root).textContent = `Day ${Math.min(s.day, RULES.days)} of ${RULES.days}`;
      for (const key of ['food', 'water', 'wood', 'shelter']) $(`[data-tile="${key}"] b`, root).textContent = Math.max(0, s[key]);
      $('[data-left]', root).textContent = `${left} left`;
      for (const k of KEYS) {
        $(`[data-hours="${k}"]`, root).textContent = plan[k];
        $(`[data-job="${k}"][data-step="-1"]`, root).disabled = plan[k] === 0;
        $(`[data-job="${k}"][data-step="1"]`, root).disabled = left === 0 || (k === 'build' && plan.build >= maxBuild());
      }
      const food = s.food + plan.fish * 2 - RULES.needFood, water = s.water + plan.water * 3 - RULES.needWater;
      const bad = food < 0 || water < 0;
      const note = $('[data-tonight]', root);
      note.classList.toggle('bad', bad);
      note.textContent = (bad ? 'This plan runs out tonight! ' : 'After dinner tonight: ') + `${food} food, ${water} water.`;
      const end = $('[data-end]', root);
      end.disabled = left > 0;
      end.textContent = left > 0 ? `${left} ${left === 1 ? 'hour' : 'hours'} left to plan` : 'End day';
    }

    // Opportunity cost: what the same hours would have made somewhere else.
    function opportunityCost() {
      const top = KEYS.reduce((a, k) => plan[k] > plan[a] ? k : a);
      const others = KEYS.filter(k => k !== top)
        .map(k => ({ n: plan[top] * JOBS[k].rate, what: JOBS[k].gives })).sort((x, y) => y.n - x.n);
      return `Your ${plan[top]} hours ${JOBS[top].name.toLowerCase()} cost you ${others[0].n} ${others[0].what} (or ${others[1].n} ${others[1].what}).`;
    }

    function endDay() {
      // 1. Collect, then build.
      s.food += plan.fish * 2;
      s.water += plan.water * 3;
      s.wood += plan.wood * 2 - plan.build * 2;
      s.shelter += plan.build;

      // 2. At most one event in the night. A storm can't hurt a strong shelter.
      let night = 'A quiet night.';
      if (s.shelter < RULES.safeShelter && Math.random() < RULES.storm) {
        s.food -= RULES.stormLoss; s.water -= RULES.stormLoss;
        night = 'Storm! It ruined 3 food and 3 water. A shelter of 3 would have saved them.';
      } else if (Math.random() < RULES.rain) {
        s.water += 6; night = 'Rain filled your containers: +6 water.';
      } else if (Math.random() < RULES.goodCatch) {
        s.food += 4; night = 'Good catch! Fish swam into your trap: +4 food.';
      }

      // 3. Eat and drink, then see if the game is over.
      s.food -= RULES.needFood; s.water -= RULES.needWater;
      const cost = opportunityCost();
      const lost = s.food < 0 || s.water < 0, won = !lost && s.day === RULES.days;
      const survived = lost ? s.day - 1 : s.day;

      if (lost || won) {
        const score = survived * 10 + Math.max(0, s.food) + Math.max(0, s.water) + 2 * s.shelter;
        const ranOut = [s.food < 0 && 'food', s.water < 0 && 'water'].filter(Boolean).join(' and ');
        sheet.innerHTML = `<h3>${won ? 'Rescued!' : 'You ran out of ' + ranOut}</h3>
          <p>${won ? 'A ship found you after 7 days.' : night + ' That was day ' + s.day + '.'}</p>
          <p class="score"><b>${score}</b> points</p>
          <p>Every hour spent on one thing was an hour not spent on another. That’s the real price of a choice.</p>
          <button type="button" class="end-day" data-next>Play again</button>`;
      } else {
        sheet.innerHTML = `<h3>End of day ${s.day}</h3><p>${night}</p>
          <p><b>Opportunity cost</b><br>${cost}</p>
          <button type="button" class="end-day" data-next>Start day ${s.day + 1}</button>`;
        s.day++;
      }
      sheet.hidden = false;
      if (won) celebrate(sheet);
      $('[data-next]', sheet).addEventListener('click', () => {
        if (lost || won) start();
        else plan.build = Math.min(plan.build, maxBuild()); // keep yesterday's plan as a starting point
        sheet.hidden = true;
        draw();
      });
      draw();
      sheet.focus({ preventScroll: true });
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-job]');
      if (btn) {
        plan[btn.dataset.job] += +btn.dataset.step;
        plan.build = Math.min(plan.build, maxBuild());
        draw();
      } else if (e.target.closest('[data-end]')) endDay();
    });
    start();
    // Open with part of a day planned, so it is clear what to do.
    Object.assign(plan, { fish: 3, water: 2 });
    draw();
  }
  $$('[data-island]').forEach(mount);
}
