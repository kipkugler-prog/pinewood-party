/* Quick Games kit for the Game Closet's Quick games shelf.
   The shared pencil-and-paper look, the back strip, score chips, the side panel, computer turns,
   a pass-the-device curtain for hidden-board games, and phone play with a room code.
   Each game page loads this file, then calls QG.duel({...}) or QG.solo({...}). */
(function () {
'use strict';

const CSS = `
[hidden]{display:none!important}
:root{color-scheme:light dark;--bg:light-dark(#f5f7fb,#111720);--rule:light-dark(#e1e8f2,#1a2230);--card:light-dark(#fff,#18202b);--ink:light-dark(#1b2230,#e8edf4);--soft:light-dark(#5a6476,#98a4b6);--dot:light-dark(#262b35,#e2e7ef);--line:light-dark(#d5dce7,#2a3443);--p0:light-dark(#1f5bd8,#74a8ff);--p1:light-dark(#d63c2a,#ff7d69);--good:light-dark(#1d7a46,#6fdc9a);--bad:light-dark(#c0392b,#ff8a7a)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background-color:var(--bg);background-image:linear-gradient(var(--rule) 1px,transparent 1px),linear-gradient(90deg,var(--rule) 1px,transparent 1px);background-size:26px 26px;color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;overflow-x:clip;min-height:100vh}
.wrap{max-width:1060px;margin:0 auto;padding:clamp(16px,3vw,40px) max(4vw,14px) 48px;display:grid;gap:20px;grid-template-columns:minmax(0,1fr)}
.main{display:grid;gap:14px;width:100%;max-width:var(--mainw,560px);justify-self:center}
@media(min-width:880px){.wrap{grid-template-columns:minmax(0,1fr) 290px;align-items:start}.side{position:sticky;top:24px;margin-top:62px}}
h1{font:400 clamp(34px,6vw,46px)/1.05 'Patrick Hand',cursive;margin:0;text-wrap:balance}
.hand{font-family:'Patrick Hand',cursive}
.scores{display:flex;flex-wrap:wrap;gap:10px}
.chip{flex:1 1 150px;display:flex;align-items:center;gap:10px;padding:8px 14px;min-height:60px;background:var(--card);border:2px solid var(--line);border-radius:12px;transition:border-color .2s,background-color .2s}
.tok{flex:none;display:grid;place-items:center;width:30px;height:30px}
.tok svg{width:100%;height:100%;display:block}
.nm{flex:1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc{font:400 36px/1 'Patrick Hand',cursive}
.ties{flex:0 0 auto;display:grid;place-items:center;align-content:center;padding:4px 10px;min-height:60px;min-width:58px;background:var(--card);border:2px solid var(--line);border-radius:12px;text-align:center}
.ties small{font-size:12px;font-weight:700;color:var(--soft);line-height:1}
.ties b{font:400 30px/1 'Patrick Hand',cursive}
.chip.on{border-color:var(--pc,var(--ink));background:color-mix(in srgb,var(--pc,var(--ink)) 10%,var(--card))}
@media(max-width:480px){.scores{gap:6px}.chip{flex-basis:120px;padding:6px 10px;gap:6px}.nm{font-size:14px;white-space:normal;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}.tok{width:24px;height:24px}.sc{font-size:30px}.ties{min-width:48px;padding:4px 6px}}
.sheet{position:relative;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:clamp(10px,3vw,24px);box-shadow:0 18px 40px -22px #0b1220aa}
.status{margin:0;text-align:center;font:400 27px/1.2 'Patrick Hand',cursive;min-height:33px}
.status.t0{color:var(--p0)}.status.t1{color:var(--p1)}
.over,.curtain{position:absolute;inset:0;display:grid;place-items:center;padding:16px;border-radius:14px;background:color-mix(in srgb,var(--card) 72%,transparent);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:5}
.curtain{background:var(--card)}
.win{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 50px -20px #0b1220aa;width:min(100%,340px)}
.win h2{font:400 40px/1.05 'Patrick Hand',cursive;margin:0 0 6px}
.win p{margin:0 0 16px;color:var(--soft);font-weight:600}
.panel{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;gap:18px}
.row{display:flex;gap:10px}
.btn{flex:1;min-height:46px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 16px Nunito,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.btn.primary{background:var(--ink);border-color:var(--ink);color:var(--card)}
.btn:disabled{opacity:.45;cursor:default}
.btn.sm{flex:none;min-height:36px;padding:0 12px;font-size:14px}
.lbl{display:block;font-size:14px;font-weight:700;color:var(--soft);margin-bottom:6px}
.seg{display:flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.seg button{flex:1;min-height:44px;border:0;background:transparent;color:var(--ink);font:600 15px Nunito,system-ui,sans-serif;cursor:pointer;white-space:nowrap;padding:0 4px;touch-action:manipulation}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-pressed=true]{background:var(--ink);color:var(--card)}
.seg button small{display:block;font-size:11px;font-weight:700;opacity:.75;line-height:1.1}
.names{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
input,select{width:100%;min-height:44px;padding:8px 10px;font:16px Nunito,system-ui,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px}
input:disabled{color:var(--soft)}
:focus-visible{outline:3px solid var(--p0);outline-offset:2px}
.linkbtn{background:none;border:0;padding:6px 2px;color:var(--soft);font:700 14px Nunito,system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px;justify-self:start}
details summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
details ul{margin:4px 0 0;padding-left:20px;color:var(--soft)}
details li{margin:5px 0}
.onl p{margin:4px 0 10px;color:var(--soft);font-size:14px;font-weight:600}
.onl .btn{width:100%}.onl .btn+.btn{margin-top:8px}
.jinfo{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;margin:12px 0 8px}
.qr{background:#fff;padding:6px;border-radius:10px;line-height:0}.qr img,.qr canvas{width:112px;height:112px}
.jl{margin:0!important;font-size:12px!important}.ju{margin:0 0 4px!important;font-weight:800;color:var(--ink)!important;font-size:13px!important;line-height:1.25}
.jc{margin:0!important;font:400 40px/1 'Patrick Hand',cursive;letter-spacing:.12em;color:var(--ink)!important}
.seats{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}
.seats li{display:flex;align-items:center;gap:8px;font-weight:700}
.seats li span{flex:1}
.seats .tok{width:24px;height:24px;flex:none!important}
.seats .btn{width:auto!important;flex:none}
.gbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--card);border:2px solid var(--line);border-radius:12px;font-weight:700}
.gbar button{min-height:38px;flex:none}
.jcard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;display:grid;gap:10px}
.jcard h2{font:400 34px/1.05 'Patrick Hand',cursive;margin:0}
.jcard input{min-height:52px;font-size:20px}
#jcode{text-transform:uppercase;letter-spacing:.25em;text-align:center;font-weight:800}
.jerr{color:var(--bad);font-weight:800;margin:0}
body.guest .side{display:none}
body.guest .wrap{grid-template-columns:minmax(0,1fr)}
.stat{display:flex;gap:10px;flex-wrap:wrap}
.stat>div{flex:1 1 90px;background:var(--card);border:2px solid var(--line);border-radius:12px;padding:6px 12px;min-height:56px;display:grid;align-content:center}
.stat small{font-size:12px;font-weight:700;color:var(--soft);line-height:1.1}
.stat b{font:400 28px/1.05 'Patrick Hand',cursive}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clone = o => JSON.parse(JSON.stringify(o));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const STRIP = `<div id="gc-strip" style="position:relative;z-index:2147483000;display:flex;align-items:center;height:34px;padding:0 max(12px,env(safe-area-inset-left,0px));background:#1c1c1e;color:#f4f4f4;font:700 14px/1 system-ui,-apple-system,Segoe UI,sans-serif;letter-spacing:.02em"><a href="index.html" style="color:#f4f4f4;text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:7px 10px;margin-left:-10px;border-radius:8px" aria-label="Back to the Game Closet"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>The Game Closet</a></div>`;
const seg = (id, items, cur) => `<div class="seg" id="${id}">${items.map(([v, t, s]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
const onSeg = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) fn(b.dataset.v); });
const press = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v) === String(v)); };
const help = lines => `<details><summary>How to play</summary><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul></details>`;

/* The page frame every quick game shares. */
function shell(G) {
  if (G.mainWidth) document.documentElement.style.setProperty('--mainw', G.mainWidth);
  document.body.insertAdjacentHTML('afterbegin', `${STRIP}<div class="wrap"><main class="main">
    <h1>${esc(G.title)}</h1>
    <div class="gbar" id="gbar" hidden><span id="gtxt"></span><button class="btn" id="gleave" type="button">Leave</button></div>
    <div class="jcard" id="jcard" hidden><h2>Join a phone game</h2><p style="margin:0;color:var(--soft);font-weight:600">Type the code shown on the other screen.</p>
      <label><span class="lbl">Room code</span><input id="jcode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
      <label><span class="lbl">Your name</span><input id="jname" maxlength="14" autocomplete="nickname"></label>
      <p class="jerr" id="jerr"></p><div class="row"><button class="btn" id="jcancel" type="button">Cancel</button><button class="btn primary" id="jgo" type="button">Join</button></div></div>
    <div id="top"></div>
    <div class="sheet" id="sheet"><div id="board"></div>
      <div class="curtain" id="curtain" hidden><div class="win"><h2 id="ctitle">Pass the device</h2><p id="ctxt"></p><button class="btn primary" id="cgo" type="button" style="width:100%">Show my board</button></div></div>
      <div class="over" id="over" hidden><div class="win"><h2 id="wt">Game over</h2><p id="ws"></p><div class="row"><button class="btn" id="look" type="button">See board</button><button class="btn primary" id="again" type="button">Play again</button></div></div></div>
    </div>
    <p class="status" id="status" aria-live="polite"></p>
    <div id="below"></div>
  </main><aside class="side"><div class="panel" id="panel"></div></aside></div>`);
  $('look').addEventListener('click', () => { $('over').hidden = true; });
}

/* ---------- phone play (2 seats), shared by the duel games ---------- */
function phoneBlock(G) {
  return `<div class="onl" id="onl"><span class="lbl">Play on phones</span>
    <div id="offBox"><p>Each player uses their own phone. No account needed.</p>
      <button class="btn primary" id="hostBtn" type="button">Play on two phones</button><button class="btn" id="joinBtn" type="button">Join a game on this device</button><p class="jerr" id="herr"></p></div>
    <div id="onBox" hidden>
      <div class="jinfo"><div class="qr" id="qr"></div><div><p class="jl">Scan the code, or go to</p><p class="ju" id="ju"></p><p class="jl">and enter</p><p class="jc" id="jc"></p></div></div>
      <span class="lbl">This screen</span>
      ${seg('hseat', [['0', 'Plays ' + esc(G.seatWord[0])], ['-1', 'Board only']], G.privacy ? '-1' : '0')}
      <ul class="seats" id="seats"></ul>
      <button class="btn" id="offBtn" type="button">Stop phone play</button>
    </div></div>`;
}

/* ---------- two-player turn games ---------- */
function duel(G) {
  shell(G);
  const K = 'closet-' + G.key, LV = { easy: 'Easy computer', med: 'Computer', hard: 'Hard computer' };
  const saved = store.get(K, {});
  let mode = saved.mode === 'cpu' || saved.mode === '2p' ? saved.mode : (G.defaultMode || '2p');
  let lvl = ['easy', 'med', 'hard'].includes(saved.lvl) ? saved.lvl : 'med';
  let names = [(saved.names || [])[0] || G.names[0], (saved.names || [])[1] || G.names[1]];
  const opts = {};
  for (const o of G.options || []) opts[o.key] = saved.opts && o.items.some(i => String(i[0]) === String(saved.opts[o.key])) ? saved.opts[o.key] : o.def;
  let S = null, hist = [], tally = [0, 0, 0], starter = 0, gid = 'g0', timer = null, endT = null, curtainFor = -1;
  let ON = null, GUEST = null;
  const save = () => store.set(K, { mode, lvl, names, opts });
  const dly = (d, def) => typeof d === 'function' ? d(S) : (d || def);
  const isCpu = p => mode === 'cpu' && p === 1 && !GUEST;
  const nameOf = p => isCpu(p) ? LV[lvl] : (names[p] || G.names[p]);
  const ctx = {
    move: m => doMove(m), act: (a, x) => doAct(a, x), nameOf, isCpu, opts, board: $('board'), esc, pick, clone, store,
    get mode() { return mode; }, get lvl() { return lvl; }, get phones() { return !!(ON || GUEST); },
    redraw: () => draw(false), tok: p => G.token(p)
  };

  /* panel */
  $('top').innerHTML = `<div class="scores">${[0, 1].map(p => `<div class="chip" id="c${p}" style="--pc:${G.color(p)}"><span class="tok" aria-hidden="true">${G.token(p)}</span><span class="nm" id="n${p}"></span><b class="sc" id="s${p}" aria-label="wins">0</b></div>`).join(G.ties === false ? '' : '<div class="ties" title="Tie games"><small>Ties</small><b id="st">0</b></div>')}</div>`;
  $('panel').innerHTML = `
    <div class="row"><button class="btn" id="undo" type="button"${G.noUndo ? ' hidden' : ''}>Undo</button><button class="btn primary" id="new" type="button">New game</button></div>
    <div><span class="lbl">Players</span>${seg('mode', [['2p', '2 players'], ['cpu', 'vs computer']], mode)}</div>
    <div id="lvlBox"><span class="lbl">Computer</span>${seg('lvl', [['easy', 'Easy'], ['med', 'Medium'], ['hard', 'Hard']], lvl)}</div>
    ${(G.options || []).map(o => `<div><span class="lbl">${esc(o.label)}</span>${seg('o-' + o.key, o.items, opts[o.key])}</div>`).join('')}
    <div class="names">${[0, 1].map(p => `<label><span class="lbl">${esc(G.seatWord[p])}</span><input id="in${p}" maxlength="14" autocomplete="off"></label>`).join('')}</div>
    <button class="linkbtn" id="reset" type="button">Reset the score</button>
    ${phoneBlock(G)}
    ${help(G.help)}`;

  const sync = () => {
    press('mode', mode); press('lvl', lvl); $('lvlBox').hidden = mode !== 'cpu';
    for (const o of G.options || []) press('o-' + o.key, opts[o.key]);
    $('in0').value = names[0];
    const i1 = $('in1'); i1.disabled = mode === 'cpu'; i1.value = mode === 'cpu' ? LV[lvl] : names[1];
  };

  /* who can do what */
  const mySeat = () => GUEST ? GUEST.seat() : -1;
  const hostMay = p => !ON || !ON.seats[p] || ON.seats[p] === 'host';
  function canMove() {
    if (!S || S.over) return false;
    if (G.canMove && !G.canMove(S)) return false;
    if (GUEST) return mySeat() === S.turn;
    if (isCpu(S.turn)) return false;
    if (curtainFor >= 0) return false;
    return hostMay(S.turn);
  }
  function viewSeat() {
    if (GUEST) return mySeat();
    if (mode === 'cpu') return 0;
    if (G.privacy) { if (ON) return ON.hostSeat === 0 ? 0 : -1; return curtainFor >= 0 ? -1 : S.turn; }
    return S.turn;
  }

  /* drawing */
  function draw(anim) {
    if (!S) return;
    const V = { seat: viewSeat(), canMove: canMove(), mine: p => GUEST ? mySeat() === p : (!isCpu(p) && hostMay(p)) };
    $('curtain').hidden = curtainFor < 0;
    if (curtainFor >= 0) { $('ctitle').textContent = `${nameOf(curtainFor)}'s turn`; $('ctxt').textContent = (G.curtainNote ? G.curtainNote(S, ctx) + ' ' : '') + `Pass the device to ${nameOf(curtainFor)}. Everyone else, no peeking!`; $('cgo').textContent = `I'm ${nameOf(curtainFor)}: show my board`; }
    G.render(S, V, anim, ctx);
    for (const p of [0, 1]) {
      $('n' + p).textContent = nameOf(p); $('s' + p).textContent = tally[p];
      $('c' + p).classList.toggle('on', !S.over && S.turn === p);
    }
    if ($('st')) $('st').textContent = tally[2];
    const s = $('status'), custom = G.status && G.status(S, V, ctx);
    const sp = S.over ? (S.winner === 0 || S.winner === 1 ? S.winner : -1) : S.turn;
    s.className = 'status'; s.style.color = sp >= 0 ? (G.ink ? G.ink(sp) : G.color(sp)) : '';
    if (custom) s.textContent = custom;
    else if (S.over) s.textContent = result();
    else if (GUEST) s.textContent = mySeat() === S.turn ? 'Your turn!' : mySeat() >= 0 ? `Waiting for ${nameOf(S.turn)}…` : `${nameOf(S.turn)}'s turn`;
    else if (isCpu(S.turn)) s.textContent = 'Computer is thinking…';
    else s.textContent = mode === 'cpu' ? 'Your turn' : `${nameOf(S.turn)}'s turn`;
    $('undo').disabled = !hist.length || !!GUEST || !!ON;
    if (ON) pub();
    if (GUEST) guestBar();
  }
  function result() {
    if (G.result) { const r = G.result(S, ctx); if (r) return r; }
    if (!(S.winner === 0 || S.winner === 1)) return "It's a tie!";
    if (mode === 'cpu' && !GUEST) return S.winner === 0 ? 'You win!' : 'Computer wins!';
    if (GUEST) return mySeat() === S.winner ? 'You win!' : `${nameOf(S.winner)} wins!`;
    return `${nameOf(S.winner)} wins!`;
  }
  function showEnd() {
    $('wt').textContent = result();
    $('wt').className = S.winner === 0 || S.winner === 1 ? 't' + S.winner : '';
    $('wt').style.color = S.winner === 0 || S.winner === 1 ? (G.ink ? G.ink(S.winner) : G.color(S.winner)) : '';
    $('ws').textContent = `${nameOf(0)} ${tally[0]}` + (G.ties === false ? '' : `  ·  Ties ${tally[2]}`) + `  ·  ${nameOf(1)} ${tally[1]}`;
    $('again').hidden = !!GUEST && mySeat() < 0; $('again').disabled = false; $('again').textContent = 'Play again';
    $('over').hidden = false;
  }
  const hideEnd = () => { clearTimeout(endT); $('over').hidden = true; };

  /* playing */
  function settle(prevTurn, anim) {
    if (S.over && !S.counted) { S.counted = true; if (S.winner === 0 || S.winner === 1) tally[S.winner]++; else tally[2]++; }
    if (G.privacy && mode === '2p' && !ON && !GUEST && !S.over && S.turn !== prevTurn) curtainFor = S.turn;
    draw(anim);
    if (S.over) { clearTimeout(endT); endT = setTimeout(showEnd, dly(G.endDelay, 1000)); }
    else maybeCpu();
  }
  function play(m) {
    const S2 = G.apply(clone(S), m, ctx); if (!S2) return false;
    hist.push({ S, tally: tally.slice() });
    const pt = S.turn; S = S2; settle(pt, true); return true;
  }
  function doMove(m) {
    if (GUEST) { if (canMove()) GUEST.send('mv', JSON.stringify(m)); return; }
    if (!canMove()) return;
    play(m);
  }
  function actAs(seat, a, x) {
    if (!G.act || !S) return;
    const S2 = G.act(clone(S), seat, a, x, ctx); if (!S2) return;
    const pt = S.turn; S = S2; settle(pt, false);
  }
  function doAct(a, x) {
    if (GUEST) { const s = mySeat(); if (s >= 0) GUEST.send(a, x === undefined ? null : JSON.stringify(x)); return; }
    const seat = ON ? (ON.hostSeat === 0 ? 0 : -1) : (mode === 'cpu' ? 0 : S.turn);
    if (seat >= 0) actAs(seat, a, x);
  }
  function maybeCpu() {
    if (!S || S.over || !isCpu(S.turn)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!S || S.over || !isCpu(S.turn)) return;
      const t0 = performance.now(), r = G.ai(clone(S), lvl, ctx);
      timer = setTimeout(() => {
        if (!S || S.over || !isCpu(S.turn) || !r) return;
        if (r.a) actAs(1, r.a, r.x); else play(r.m);
      }, Math.max(40, dly(G.cpuDelay, 480) - (performance.now() - t0)));
    }, 60);
  }
  function undo() {
    if (!hist.length || GUEST || ON) return;
    clearTimeout(timer); hideEnd();
    let h = hist.pop();
    while (mode === 'cpu' && h.S.turn === 1 && hist.length) h = hist.pop();
    S = h.S; tally = h.tally; curtainFor = -1;
    draw(false); maybeCpu();
  }
  function newGame(alt) {
    clearTimeout(timer); hideEnd();
    if (alt) starter = 1 - starter;
    S = G.newState(opts, starter, ctx); hist = [];
    gid = Math.random().toString(36).slice(2, 9);
    curtainFor = G.privacy && mode === '2p' && !ON && !GUEST ? S.turn : -1;
    draw(false); maybeCpu();
  }
  function freshMatch() { tally = [0, 0, 0]; starter = 0; newGame(false); }

  $('undo').addEventListener('click', undo);
  $('new').addEventListener('click', () => newGame(true));
  $('again').addEventListener('click', () => { if (GUEST) { GUEST.again(); return; } newGame(true); });
  $('reset').addEventListener('click', freshMatch);
  $('cgo').addEventListener('click', () => { curtainFor = -1; draw(false); });
  onSeg('mode', v => { if (v === mode) return; mode = v; save(); sync(); freshMatch(); });
  onSeg('lvl', v => { if (v === lvl) return; lvl = v; save(); sync(); freshMatch(); });
  for (const o of G.options || []) onSeg('o-' + o.key, v => { if (String(v) === String(opts[o.key])) return; const it = o.items.find(i => String(i[0]) === v); opts[o.key] = it ? it[0] : v; save(); sync(); freshMatch(); });
  [0, 1].forEach(p => $('in' + p).addEventListener('input', e => { names[p] = e.target.value.trim() || G.names[p]; save(); draw(false); }));

  /* phone play: this screen hosts; players join from their phones */
  const CR = window.ClosetRoom;
  if (!CR) $('onl').hidden = true;
  function hostUI() {
    $('offBox').hidden = !!ON; $('onBox').hidden = !ON; if (!ON) return;
    $('jc').textContent = ON.code; $('ju').innerHTML = CR.urlHTML(CR.shortURL(G.page));
    press('hseat', ON.hostSeat);
    $('seats').innerHTML = [0, 1].map(p => {
      const u = ON.seats[p], ph = u && u !== 'host' ? ON.P[u] : null;
      const txt = u === 'host' ? 'This screen' : ph ? esc(ph.name) + (ph.online === false ? ' (offline)' : '') : 'Waiting for a phone…';
      return `<li><span class="tok" aria-hidden="true">${G.token(p)}</span><span>${txt}</span>${ph ? `<button class="btn sm" data-free="${p}" type="button">Free</button>` : ''}</li>`;
    }).join('');
    for (const p of [0, 1]) { const u = ON.seats[p]; if (u && u !== 'host' && ON.P[u]) { names[p] = String(ON.P[u].name || '').slice(0, 14) || G.names[p]; if (document.activeElement !== $('in' + p)) $('in' + p).value = names[p]; } }
  }
  function seatPhones() {
    const ids = Object.entries(ON.P).filter(([, p]) => p && p.name && !p.kicked).sort((a, b) => (a[1].joined || 0) - (b[1].joined || 0)).map(x => x[0]);
    for (const u of ids) { if (ON.seats.includes(u)) continue; const f = ON.seats.findIndex(x => !x); if (f < 0) break; ON.seats[f] = u; }
  }
  function pub() {
    if (!ON) return; hostUI();
    ON.room.publish({ gid, s: JSON.stringify(S), names: [nameOf(0), nameOf(1)], seats: ON.seats.map(x => x || ''), tally });
    ON.room.inputs(gid, (uid, a, x) => {
      const seat = ON.seats.indexOf(uid); if (seat < 0 || !S) return;
      let v = null; try { v = x == null ? null : JSON.parse(x); } catch (e) { return; }
      if (a === 'mv') { if (!S.over && S.turn === seat && (!G.canMove || G.canMove(S))) play(v); }
      else if (a === 'again') { if (S.over) newGame(true); }
      else actAs(seat, a, v);
    });
  }
  async function startHost() {
    $('hostBtn').disabled = true; $('hostBtn').textContent = 'Opening a room…'; $('herr').textContent = '';
    let room;
    try { room = await CR.host(G.app, 'closet-' + G.app + '-room'); }
    catch (e) { $('hostBtn').disabled = false; $('hostBtn').textContent = 'Play on two phones'; $('herr').textContent = "Couldn't open a room. Check the internet, then try again."; return; }
    const hs = G.privacy ? -1 : 0;
    ON = { code: room.code, room, P: {}, hostSeat: hs, seats: [hs === 0 ? 'host' : '', ''] };
    if (mode !== '2p') { mode = '2p'; save(); sync(); }
    CR.qr($('qr'), CR.pageURL(G.page, ON.code));
    room.players(v => { ON.P = v; seatPhones(); hostUI(); draw(false); });
    $('hostBtn').disabled = false; $('hostBtn').textContent = 'Play on two phones';
    freshMatch();
  }
  if (CR) {
    $('hostBtn').addEventListener('click', startHost);
    $('offBtn').addEventListener('click', () => { if (!ON) return; ON.room.inputs('', () => {}); ON.room.publish({ gid: '', closed: true }); ON = null; hostUI(); freshMatch(); });
    onSeg('hseat', v => { if (!ON) return; v = +v; ON.hostSeat = v;
      if (v === 0) { if (ON.seats[0] && ON.seats[0] !== 'host') { const u = ON.seats[0]; ON.seats[0] = 'host'; if (!ON.seats[1]) ON.seats[1] = u; } else ON.seats[0] = 'host'; }
      else ON.seats = ON.seats.map(x => x === 'host' ? '' : x);
      seatPhones(); hostUI(); draw(false); });
    $('seats').addEventListener('click', e => { const b = e.target.closest('[data-free]'); if (!b || !ON) return; const p = +b.dataset.free, u = ON.seats[p]; ON.seats[p] = ON.hostSeat === p ? 'host' : ''; if (u) ON.room.kick(u).catch(() => {}); names[p] = G.names[p]; hostUI(); draw(false); });
  }

  /* phone side */
  const JS = 'closet-' + G.app + '-join', QS = new URLSearchParams(location.search), QC = (QS.get('c') || '').toUpperCase();
  const jstore = () => CR && CR.DEV ? sessionStorage : localStorage;
  const jget = () => { try { return JSON.parse(jstore().getItem(JS) || '{}'); } catch (e) { return {}; } };
  const jset = o => { try { jstore().setItem(JS, JSON.stringify(o)); } catch (e) {} };
  const arr = x => Array.isArray(x) ? x : Object.keys(x || {}).sort((a, b) => a - b).map(k => x[k]);
  function joinCard(msg, code) {
    document.body.classList.add('guest'); $('jcard').hidden = false; $('gbar').hidden = true; $('sheet').hidden = true; $('top').hidden = true;
    const j = jget(); $('jcode').value = code || j.code || ''; $('jname').value = j.name || ''; $('jerr').textContent = msg || '';
    (!$('jcode').value ? $('jcode') : $('jname')).focus();
  }
  async function guestJoin(code, name) {
    name = String(name || '').trim().slice(0, 14); if (!name) return joinCard('Type your name.', code);
    $('jgo').disabled = true; $('jgo').textContent = 'Joining…';
    let R;
    try { R = await CR.join(code, G.app, { name }); }
    catch (e) { $('jgo').disabled = false; $('jgo').textContent = 'Join'; return joinCard(e && e.user ? e.message : "Couldn't connect. Check the internet, then try again.", code); }
    $('jgo').disabled = false; $('jgo').textContent = 'Join'; jset({ code: R.code, name });
    clearTimeout(timer); mode = '2p'; hist = []; curtainFor = -1;
    GUEST = {
      R, v: null, buzz: '',
      seat: () => GUEST.v && GUEST.v.seats ? arr(GUEST.v.seats).indexOf(R.me) : -1,
      send(a, x) { if (GUEST.v && GUEST.v.gid) R.send(GUEST.v.gid, a, x).catch(() => {}); },
      again() { if (GUEST.seat() < 0) return; GUEST.send('again', null); $('again').disabled = true; $('again').textContent = 'Asked the host…'; }
    };
    $('jcard').hidden = true; $('gbar').hidden = false; $('sheet').hidden = false; $('top').hidden = false;
    R.state(v => {
      if (!GUEST) return; GUEST.v = v;
      if (!v || v.closed || !v.gid || !v.s) { S = null; $('gtxt').textContent = `Room ${R.code}: waiting for the host to start.`; $('board').innerHTML = ''; $('status').textContent = ''; return; }
      const wasGid = gid, wasOver = S && S.over;
      try { S = JSON.parse(v.s); } catch (e) { return; }
      gid = v.gid; names = arr(v.names).map(String); tally = arr(v.tally).map(Number); if (tally.length !== 3) tally = [0, 0, 0];
      draw(true);
      if (S.over && (!wasOver || wasGid !== gid)) { clearTimeout(endT); endT = setTimeout(showEnd, dly(G.endDelay, 1000)); }
      if (!S.over) hideEnd();
      const s = mySeat();
      if (!S.over && s === S.turn) { const t = gid + ':' + hist.length + ':' + v.s.length + ':' + S.turn; if (GUEST.buzz !== t) { GUEST.buzz = t; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} } }
    });
  }
  function guestBar() { const s = mySeat(); $('gtxt').textContent = `Room ${GUEST.R.code} · ` + (s >= 0 ? `You're ${G.seatWord[s]}` : "You're watching"); }
  if (CR) {
    $('joinBtn').addEventListener('click', () => joinCard(''));
    $('jgo').addEventListener('click', () => guestJoin($('jcode').value, $('jname').value));
    $('jname').addEventListener('keydown', e => { if (e.key === 'Enter') $('jgo').click(); });
    $('jcancel').addEventListener('click', () => { document.body.classList.remove('guest'); $('jcard').hidden = true; $('sheet').hidden = false; $('top').hidden = false; if (QC) history.replaceState(null, '', location.pathname + (CR.DEV ? '?dev=1' : '')); draw(false); });
    $('gleave').addEventListener('click', e => { const b = e.currentTarget; if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = 'Tap again'; setTimeout(() => { delete b.dataset.arm; b.textContent = 'Leave'; }, 3000); return; }
      if (GUEST) GUEST.R.leave().catch(() => {}); GUEST = null; const j = jget(); jset({ name: j.name }); location.href = location.pathname + (CR.DEV ? '?dev=1' : ''); });
  }

  if (G.init) G.init(ctx);
  sync(); newGame(false);
  if (CR && QC) { const j = jget(); if (j.code === QC && j.name) guestJoin(QC, j.name); else joinCard('', QC); }
  window.__qg = { get S() { return S; }, ctx, play, newGame, setMode: v => { mode = v; sync(); freshMatch(); }, setLvl: v => { lvl = v; sync(); }, setOpt: (k, v) => { opts[k] = v; sync(); freshMatch(); }, ai: () => G.ai(clone(S), lvl, ctx) };
}

/* ---------- solo games: the same frame without seats ---------- */
function solo(G) {
  shell(G);
  return { $, esc, pick, clone, store, seg, onSeg, press, help, board: $('board') };
}

window.QG = { duel, solo, shell, $, esc, pick, clone, store, seg, onSeg, press, help };
})();
