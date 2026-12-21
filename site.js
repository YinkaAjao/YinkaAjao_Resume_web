// The chess puzzle. White to move, checkmate in one.
{
  const board = document.querySelector('#board'), say = document.querySelector('#say'), show = document.querySelector('#answer');
  const NAMES = { K: 'king', Q: 'queen', R: 'rook', N: 'knight', P: 'pawn' }, GLYPHS = { K: '♚', Q: '♛', R: '♜', N: '♞', P: '♟' };
  const START = { a8: 'bR', g8: 'bR', h8: 'bK', b7: 'bP', g7: 'bP', h7: 'bP', a6: 'bP', c5: 'bQ', g5: 'wN', b3: 'wP', a2: 'wP', f2: 'wP', g2: 'wP', h2: 'wP', d1: 'wR', g1: 'wK' };
  // Every legal move here, worked out ahead of time with chess.js. Only one of them is checkmate.
  const MOVES = { g5: 'e6 f7 h7 h3 f3 e4', b3: 'b4', a2: 'a3 a4', g2: 'g3 g4', h2: 'h3 h4', d1: 'd2 d3 d4 d5 d6 d7 d8 e1 f1 c1 b1 a1', g1: 'h1 f1' };
  let pieces = { ...START }, picked = null, solved = false;

  function draw(focus) {
    board.replaceChildren(...[8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank, r) => [...'abcdefgh'].map((file, f) => {
      const at = file + rank, piece = pieces[at], target = picked && MOVES[picked].split(' ').includes(at), live = !solved && (at in MOVES || target);
      const square = document.createElement(live ? 'button' : 'span');
      square.className = [(r + f) % 2 ? 'dark' : 'light', piece?.[0], at === picked && 'picked', target && 'target', solved && at === 'h8' && 'mated'].filter(Boolean).join(' ');
      if (piece) square.append(Object.assign(document.createElement('span'), { className: 'piece', textContent: GLYPHS[piece[1]] + '︎' }));
      square.dataset.square = at;
      const name = piece ? `${piece[0] === 'w' ? 'White' : 'Black'} ${NAMES[piece[1]]}, ${at}` : at;
      if (live) {
        square.type = 'button';
        square.dataset.at = at;
        square.setAttribute('aria-label', target ? `Move to ${name}` : name);
        if (at === picked) square.setAttribute('aria-pressed', 'true');
        square.onclick = event => (target ? move(at, event) : pick(at));
      } else if (piece) { square.setAttribute('role', 'img'); square.setAttribute('aria-label', name); }
      return square;
    })));
    if (focus) board.querySelector(`[data-at="${focus}"]`)?.focus();
  }
  // Slide a piece between two squares. Skipped for keyboard users and anyone who asked for less motion.
  const still = event => event.detail === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const square = at => board.querySelector(`[data-square="${at}"]`);
  const offset = (from, to) => {
    const a = square(from).getBoundingClientRect(), b = square(to).getBoundingClientRect();
    return `translate(${b.left - a.left}px, ${b.top - a.top}px)`;
  };
  const GLIDE = 'cubic-bezier(0.77, 0, 0.175, 1)';
  function pick(at) { picked = picked === at ? null : at; draw(at); }
  function move(to, event) {
    const from = picked;
    picked = null;
    if (from === 'g5' && to === 'f7') return finish('Checkmate. Good eye! My work is just below.', event, 250);
    draw(from);
    if (!still(event)) {
      const there = offset(from, to);
      square(from).firstChild.animate([{ transform: 'none', easing: GLIDE }, { transform: there, offset: 0.35 }, { transform: there, offset: 0.65, easing: GLIDE }, { transform: 'none' }], 750);
    }
    say.textContent = 'Not checkmate yet. Have another go.';
  }
  function finish(message, event, duration) {
    const { g5: knight, ...rest } = START;
    pieces = { ...rest, f7: knight };
    picked = null; solved = true;
    draw();
    if (!still(event)) {
      square('f7').firstChild.animate([{ transform: offset('f7', 'g5') }, { transform: 'none' }], { duration, easing: GLIDE });
      // The king turns red once the knight has landed.
      square('h8').animate([{ background: '#8b9af0', color: '#0b1433' }, { background: '#e8452c', color: '#fff' }], { duration: 150, delay: duration, fill: 'backwards' });
    }
    say.textContent = message;
    show.textContent = 'Play it again';
  }
  show.onclick = event => {
    if (!solved) return finish('Knight to f7. The king is boxed in by its own pieces, so it can’t escape.', event, 600);
    pieces = { ...START }; solved = false; draw();
    say.textContent = 'White to move. Checkmate in one.'; show.textContent = 'Show the answer';
  };
  draw();
  document.querySelector('.puzzle').hidden = false;
}

// 100 days of projects, from Monday 14 December 2026. Sundays are rest days, so they don't count.
{
  const now = new Date(), since = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(2026, 11, 14)) / 864e5);
  const day = since + 1 - Math.floor((since + 1) / 7), strip = document.querySelector('#days');
  if (day >= 1 && day <= 100) {
    strip.querySelector('b').textContent = `Day ${day} of 100`;
    strip.querySelector('i').style.setProperty('--done', `${day}%`);
    strip.hidden = false;
  }
}
