// Price War: two stalls, two prices, ten rounds. A game about trust.
{
  // Profit for [you, them] in one round.
  const PAYOFF = { 'high-high': [60, 60], 'low-low': [30, 30], 'high-low': [10, 80], 'low-high': [80, 10] };
  // The rival follows one of these plans. "mine" is the list of YOUR past moves.
  const RIVALS = {
    Copycat:      { about: 'starts high, then copies your last move', play: mine => mine.at(-1) ?? 'high' },
    'Always low': { about: 'never trusts anyone', play: () => 'low' },
    Grudger:      { about: 'stays high until you go low once, then never forgives', play: mine => mine.includes('low') ? 'low' : 'high' },
    'Coin flip':  { about: 'has no plan at all', play: () => Math.random() < 0.5 ? 'high' : 'low' }
  };
  let rival, mine, theirs, totals;

  function reset() {
    const names = Object.keys(RIVALS);
    rival = names[Math.floor(Math.random() * names.length)];
    mine = []; theirs = []; totals = [0, 0];
    $('#war-news').textContent = 'A new rival has opened across the street. You both choose a price at the same time.';
    draw();
  }

  function play(move) {
    if (mine.length === 10) return;
    const reply = RIVALS[rival].play(mine); // decided before seeing this round's move
    const [me, them] = PAYOFF[`${move}-${reply}`];
    mine.push(move); theirs.push(reply);
    totals[0] += me; totals[1] += them;
    if (mine.length === 10) {
      $('#war-news').textContent = `Your rival was the ${rival}: it ${RIVALS[rival].about}. You made ₹${totals[0]}. Two stalls that trust each other all game make ₹600 each.`;
      if (totals[0] >= 500) celebrate($('#war-news'));
    } else {
      $('#war-news').textContent = {
        'high-high': 'You both kept prices high. ₹60 each.',
        'low-low': 'You both cut prices. Only ₹30 each.',
        'high-low': 'They undercut you! You made ₹10, they made ₹80.',
        'low-high': 'You undercut them. ₹80 for you, ₹10 for them. Will they forget?'
      }[`${move}-${reply}`];
    }
    draw();
  }

  function draw() {
    const done = mine.length === 10;
    $('#me-total').textContent = '₹' + totals[0];
    $('#them-total').textContent = '₹' + totals[1];
    $('#war-round').textContent = done ? 'Game over' : `Round ${mine.length + 1} of 10`;
    const marks = list => Array.from({ length: 10 }, (_, i) =>
      `<li class="${list[i] || ''}">${list[i] ? (list[i] === 'high' ? 'High' : 'Low') : ''}</li>`).join('');
    $('#me-log').innerHTML = marks(mine);
    $('#them-log').innerHTML = marks(theirs);
    $$('[data-cell]').forEach(c => c.classList.toggle('on', mine.length > 0 && c.dataset.cell === `${mine.at(-1)}-${theirs.at(-1)}`));
    $$('[data-move]').forEach(btn => { btn.hidden = done; });
    $('#war-again').hidden = !done;
  }

  $$('[data-move]').forEach(btn => btn.addEventListener('click', () => play(btn.dataset.move)));
  $('#war-again').addEventListener('click', reset);
  reset();
}
