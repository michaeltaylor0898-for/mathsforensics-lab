/* ================= THE CHRISTMAS CAPER · game engine ================= */
const KEY = 'mf.xmas.v1', PKEY = 'mf.xmas.photos.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = n => Math.floor(Math.random() * n);
const POINTS = {pics:2, sound:2, board:1, wedge:3, hex:2, hexWin:10, solve:10, boardWin:10};

function fresh(){
  return {players:[], nTeams:2, teams:[], turn:0, littleAge:7, target:3,
    roundsOn:Object.fromEntries(ROUNDS.map(r=>[r.id,true])), done:{}, clips:{}, used:{},
    sound:true, snow:true, view:'setup', r:null};
}
let S = fresh();
try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.players) S = Object.assign(fresh(), j); } catch(_){}
let PHOTOS = [];
try { PHOTOS = JSON.parse(localStorage.getItem(PKEY) || '[]') || []; } catch(_){ PHOTOS = []; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(_){} }
function savePhotos(){ try { localStorage.setItem(PKEY, JSON.stringify(PHOTOS)); return true; } catch(_){ return false; } }

/* ---------- people ---------- */
const player = id => S.players.find(p => p.id === id);
const isLittle = p => p && +p.age > 0 && +p.age <= S.littleAge;
function band(age){ age = +age; if (!age) return {k:'adult', w:4, label:'Detective'};
  if (age <= S.littleAge) return {k:'little', w:1, label:'Little Elf · picture questions'};
  if (age <= 12) return {k:'junior', w:2, label:'Junior Detective'};
  if (age <= 17) return {k:'teen', w:3, label:'Detective'};
  if (age >= 70) return {k:'senior', w:3.6, label:'Senior Detective'};
  return {k:'adult', w:4, label:'Detective'}; }
function makeTeams(){
  const n = S.nTeams, teams = Array.from({length:n}, (_, i) => ({...TEAM_STYLES[i], members:[], score:0, next:0, wedges:[], pos:0}));
  const order = ['little','senior','teen','junior','adult'];
  const byBand = k => shuffle(S.players.filter(p => p.name.trim() && band(p.age).k === k));
  const start = rnd(n);
  for (const k of order) for (const p of byBand(k)) {
    const w = t => t.members.reduce((s, id) => s + band(player(id).age).w, 0);
    const cnt = t => t.members.filter(id => band(player(id).age).k === k).length;
    let best = null;
    teams.forEach((t, i) => { const key = [cnt(t), t.members.length, w(t), (i - start + n) % n];
      if (!best || cmp(key, best.key) < 0) best = {t, key}; });
    best.t.members.push(p.id);
  }
  teams.forEach(t => t.members = shuffle(t.members));
  S.teams = teams; S.turn = 0; save();
}
function cmp(a, b){ for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] - b[i]; } return 0; }
const team = i => S.teams[i];
function answerer(ti){ const t = team(ti); if (!t || !t.members.length) return null; return player(t.members[t.next % t.members.length]); }
function advance(){ const t = team(S.turn); if (t) t.next++; S.turn = (S.turn + 1) % S.teams.length; save(); }
function addPts(ti, n){ const t = team(ti); if (!t) return; t.score = Math.max(0, t.score + n); save(); drawScores(ti); }

/* draw from a bank without repeats */
function draw(key, len, ok = () => true){
  const used = S.used[key] || (S.used[key] = []);
  let pool = [...Array(len).keys()].filter(i => !used.includes(i) && ok(i));
  if (!pool.length) { S.used[key] = used.filter(i => !ok(i)); pool = [...Array(len).keys()].filter(ok); }
  const i = pool[rnd(pool.length)]; S.used[key].push(i); save(); return i;
}

/* ---------- sound ---------- */
let AC = null;
function ac(){ if (!S.sound) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch(_){ return null; } return AC; }
function tone(f, t0, dur, type = 'sine', vol = .2){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .01);
  g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05); }
function bell(f, t0 = 0, dur = 1.2, vol = .16){ tone(f, t0, dur, 'sine', vol); tone(f * 2.76, t0, dur * .5, 'sine', vol * .35); tone(f * 5.4, t0, dur * .25, 'sine', vol * .15); }
function jingle(t0 = 0, n = 1){ const a = ac(); if (!a) return; for (let k = 0; k < n; k++) { const len = .12, buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const s = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain(); hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.value = .25;
  s.buffer = buf; s.connect(hp).connect(g).connect(a.destination); s.start(a.currentTime + t0 + k * .09); } }
const SFX = {
  right(){ [523, 659, 784, 1047].forEach((f, i) => bell(f, i * .08, .9)); jingle(0, 3); },
  wrong(){ tone(140, 0, .35, 'sawtooth', .12); tone(105, .12, .4, 'sawtooth', .12); },
  boing(){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(500, a.currentTime); o.frequency.exponentialRampToValueAtTime(180, a.currentTime + .35); g.gain.setValueAtTime(.2, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .4); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .45); },
  ding(){ bell(1319, 0, .8, .14); },
  tick(){ tone(1800, 0, .03, 'square', .04); },
  reveal(){ [392, 523, 659].forEach((f, i) => bell(f, i * .06, .7, .1)); },
  strike(){ tone(90, 0, .6, 'square', .15); tone(93, 0, .6, 'sawtooth', .1); },
  roll(){ for (let i = 0; i < 7; i++) tone(300 + rnd(400), i * .07, .04, 'square', .05); },
  fanfare(){ /* Jingle Bells (1857, public domain): E E E · E E E · E G C D E */
    const N = {C:523.25, D:587.33, E:659.25, G:783.99}, seq = [['E',0],['E',.22],['E',.44],['E',.88],['E',1.1],['E',1.32],['E',1.76],['G',1.98],['C',2.2],['D',2.42],['E',2.64]];
    seq.forEach(([n, t]) => { bell(N[n], t, .5, .16); tone(N[n] / 2, t, .3, 'triangle', .06); }); jingle(0, 30); }
};

/* ---------- shell ---------- */
const SHIELD = '<svg class="shield" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 8v13c0 11-7.5 19-17 23C10.5 40 3 32 3 21V8z" fill="none" stroke="#00F0FF" stroke-width="3"/><circle cx="18" cy="20" r="6.5" fill="none" stroke="#00F0FF" stroke-width="2.6"/><path d="m23 25 6 6" stroke="#FF4D5E" stroke-width="3" stroke-linecap="round"/></svg>';
function shell(){
  document.body.insertAdjacentHTML('afterbegin', `<canvas id="snow"></canvas><canvas id="confetti"></canvas>
  <div id="app"><header class="top"><div class="brand">${SHIELD}<div>MATHS <span class="c">FORENSICS</span><small>CHRISTMAS SPECIAL</small></div></div>
  <div class="rname" id="rname"></div><div class="tools">
  <button class="ic" id="bHub" title="Rounds (Esc)">☰ Rounds</button><button class="ic" id="bSnd" title="Sound"></button><button class="ic" id="bSnow" title="Snow">❄️</button><button class="ic" id="bFs" title="Full screen (F)">⛶</button></div></header>
  <main class="stage" id="stage"></main><footer class="scores" id="scores"></footer></div>`);
  $('#bHub').onclick = () => go('hub');
  $('#bSnd').onclick = () => { S.sound = !S.sound; save(); toolState(); };
  $('#bSnow').onclick = () => { S.snow = !S.snow; save(); toolState(); };
  $('#bFs').onclick = fullscreen;
  toolState(); snow();
}
function toolState(){ $('#bSnd').textContent = S.sound ? '🔊' : '🔇'; $('#bSnow').style.opacity = S.snow ? 1 : .4; }
function fullscreen(){ try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch(_){} }
function toast(msg){ const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

function drawScores(bump){
  const el = $('#scores'); if (!el) return;
  if (!S.teams.length || S.view === 'setup') { el.hidden = true; return; } el.hidden = false;
  const showTurn = S.view.startsWith('round:');
  el.innerHTML = S.teams.map((t, i) => { const a = answerer(i);
    return `<div class="sc ${showTurn && i === S.turn ? 'turn' : ''}" style="--tc:${t.col}"><div class="ti">${t.ico}</div><div style="min-width:0">
    <div class="tn">${esc(t.name)}</div><div class="who">${showTurn && a ? 'Next up: ' + esc(a.name) : t.members.map(id => esc(player(id)?.name)).join(', ')}</div>
    ${S.view === 'round:board' ? `<div class="wedges">${CATS.map(c => `<i style="${t.wedges.includes(c.id) ? 'background:' + c.col : ''}"></i>`).join('')}</div>` : ''}</div>
    <div class="pts ${bump === i ? 'bump' : ''}">${t.score}</div><div class="adj"><button data-adj="${i}:1" title="Add a point">+</button><button data-adj="${i}:-1" title="Take a point">−</button></div></div>`; }).join('');
  $$('[data-adj]', el).forEach(b => b.onclick = () => { const [i, d] = b.dataset.adj.split(':').map(Number); addPts(i, d); });
}

function go(view){ S.view = view; save(); render(); }
function render(){
  const st = $('#stage'); st.scrollTop = 0; KEYS = {};
  const [v, id] = S.view.split(':');
  $('#rname').textContent = v === 'round' ? (ROUNDS.find(r => r.id === id) || {}).name : v === 'hub' ? 'Choose a round' : v === 'final' ? 'Final scores' : 'Setup';
  if (v === 'setup') viewSetup(st);
  else if (v === 'hub') viewHub(st);
  else if (v === 'final') viewFinal(st);
  else if (v === 'round') ({pics:rPics, wheel:rWheel, crowd:rCrowd, hex:rHex, sound:rSound, board:rBoard})[id](st);
  drawScores();
}

/* ---------- keyboard ---------- */
let KEYS = {};
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return;
  const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
  if (k === 'Escape' && S.view !== 'setup') { go('hub'); return; }
  if (k === 'F' && !KEYS.F && !KEYS.letter) { fullscreen(); return; }
  const f = KEYS[k] || (k === ' ' && KEYS.Space) || (k === 'Enter' && KEYS.Space) || (/^[A-Z]$/.test(k) && KEYS.letter && (() => KEYS.letter(k)));
  if (f) { e.preventDefault(); f(); }
});

/* ================= SETUP ================= */
function viewSetup(st){
  if (!S.players.length) S.players = [0,1,2,3].map(() => ({id:'p' + Math.random().toString(36).slice(2, 8), name:'', age:''}));
  const mins = ROUNDS.filter(r => S.roundsOn[r.id]).reduce((s, r) => s + r.mins, 0);
  st.innerHTML = `<div class="wrap">
  <div class="kicker">Maths Forensics Lab · Christmas special</div>
  <h1 class="title" style="margin:.2em 0 .3em">The <span class="r">Christmas</span> <span class="g">Caper</span></h1>
  <p class="muted" style="margin:0 0 1.2em;max-width:46em">A family quiz for the TV. You are the quizmaster: put this on the big screen, read the questions out and press the buttons. Everyone plays in teams. Children aged ${S.littleAge} and under get picture questions they can answer by pointing.</p>
  <div class="grid2">
   <div class="card"><h2 style="font-size:1.3em">1 · Who's playing?</h2><p class="note">Name and age for each person. Ages make the teams fair and choose the right questions.</p>
    <div class="players" id="plist"></div>
    <div class="row" style="margin-top:.7em"><button class="btn ghost" id="addP">+ Add a person</button><span class="muted" style="font-size:.8em">${S.players.filter(p => p.name.trim()).length} players</span></div>
    <h2 style="font-size:1.3em;margin-top:1.2em">2 · Teams</h2>
    <div class="row" style="margin:.5em 0"><span>How many teams?</span><div class="seg" id="nT">${[2,3,4].map(n => `<button data-n="${n}" class="${S.nTeams === n ? 'on' : ''}">${n}</button>`).join('')}</div>
    <button class="btn gold" id="mkT">${S.teams.length ? '🔀 Shuffle the teams' : '✨ Make the teams'}</button></div>
    <div class="teams" id="tlist">${S.teams.map(t => `<div class="tcard" style="--tc:${t.col}"><h3>${t.ico} ${esc(t.name)}</h3><ul>${t.members.map(id => { const p = player(id); return p ? `<li>${esc(p.name)}${isLittle(p) ? ' 🧸' : ''}</li>` : ''; }).join('')}</ul></div>`).join('')}</div>
    ${S.teams.length ? '<p class="note">Changed who is playing? Press Shuffle to remake the teams. Hex Hunt is a race between two teams. With 3 or 4 teams it becomes "most hexes wins".</p>' : ''}
   </div>
   <div class="card"><h2 style="font-size:1.3em">3 · Rounds</h2><p class="note">Untick any you want to skip. About <b>${mins} minutes</b> in total.</p>
    <div class="rlist">${ROUNDS.map((r, i) => `<label class="rl"><input type="checkbox" data-r="${r.id}" ${S.roundsOn[r.id] ? 'checked' : ''}><span style="font-size:1.4em">${r.ico}</span><span><b>${i + 1}. ${r.name}</b><br><span class="muted" style="font-size:.8em">${r.blurb}</span></span><span class="m">${r.mins} min</span></label>`).join('')}</div>
    <div class="row" style="margin-top:.8em;font-size:.9em"><span>Evidence Board: first team to</span><div class="seg" id="tgt">${[2,3,4,6].map(n => `<button data-t="${n}" class="${S.target === n ? 'on' : ''}">${n}</button>`).join('')}</div><span>badges wins</span></div>
    <div class="row" style="margin-top:.5em;font-size:.9em"><span>Picture questions for ages up to</span><div class="seg" id="lage">${[5,6,7,8].map(n => `<button data-a="${n}" class="${S.littleAge === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
   </div>
  </div>
  <div class="card" style="margin-top:1.2em">
   <details class="sec" id="dClips"><summary>4 · Screen & Sound: your YouTube links <span class="muted" style="font-size:.75em;font-family:var(--fb)">(${Object.values(S.clips).filter(Boolean).length} of ${CLIPS.length} added)</span></summary>
    <p class="note">For each clip, click <b>Find</b>, pick the video on YouTube, copy its address from the address bar and paste it here. To start part-way through, add <b>&amp;t=30</b> to the end (30 seconds in). On the night the video is covered, so people only <b>hear</b> it. Clips with no link open a YouTube search instead. 🧸 = good for the little ones.</p>
    <div>${CLIPS.map(c => `<div class="cliprow"><span>${c.kid ? '🧸 ' : ''}<b>${esc(c.a)}</b> <span class="muted" style="font-size:.75em">${c.yr}</span></span><input data-clip="${c.id}" placeholder="Paste a YouTube link" value="${esc(S.clips[c.id] || '')}"><span><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(c.s)}" target="_blank" rel="noopener">Find ↗</a> <span class="ok" data-ok="${c.id}">${ytId(S.clips[c.id]) ? '✓' : ''}</span></span></div>`).join('')}</div>
   </details>
   <details class="sec" id="dPics"><summary>5 · Famous Faces: your pictures <span class="muted" style="font-size:.75em;font-family:var(--fb)">(${PHOTOS.length} added)</span></summary>
    <p class="note">Add pictures of famous people, or family baby photos, from your computer, and type who it is. They come up in the Famous Faces round before the emoji clues. Pictures are kept in this browser only, so set this up on the computer you'll use on Christmas Day.</p>
    <label class="btn ghost" style="display:inline-block">📷 Add pictures<input type="file" accept="image/*" multiple id="phIn" hidden></label>
    <div class="photos">${PHOTOS.map((p, i) => `<div class="ph"><img src="${p.img}" alt=""><input data-ph="${i}" value="${esc(p.a)}" placeholder="Who is it?"><button class="x" data-phx="${i}">✕ Remove</button></div>`).join('')}</div>
   </details>
   <details class="sec"><summary>6 · Back-up and reset</summary>
    <p class="note">Save everything to a file, to move it to another computer or keep it safe.</p>
    <div class="row"><button class="btn ghost" id="exp">⬇️ Save a back-up file</button><label class="btn ghost">⬆️ Load a back-up file<input type="file" accept=".json" id="imp" hidden></label><button class="btn ghost" id="rst">🧹 New game (keep players and links)</button></div>
   </details>
  </div>
  <div class="row" style="justify-content:center;margin:1.6em 0 1em"><button class="btn big green" id="go" ${S.teams.length ? '' : 'disabled'}>🎄 Start the Christmas Caper</button></div>
  <p class="keys" style="text-align:center">Keys during play: <kbd>Space</kbd> reveal / next · <kbd>1</kbd>–<kbd>4</kbd> give points to a team · <kbd>Esc</kbd> rounds · <kbd>F</kbd> full screen</p>
  </div>`;
  const pl = $('#plist');
  pl.innerHTML = S.players.map((p, i) => `<div class="prow"><input data-pn="${i}" placeholder="Name" value="${esc(p.name)}"><input data-pa="${i}" type="number" min="1" max="110" placeholder="Age" value="${esc(p.age)}"><button class="x" data-px="${i}" title="Remove">✕</button><div class="band" data-pb="${i}">${p.age ? band(p.age).label : ''}</div></div>`).join('');
  $$('[data-pn]').forEach(el => el.oninput = () => { S.players[+el.dataset.pn].name = el.value; save(); });
  $$('[data-pa]').forEach(el => el.oninput = () => { S.players[+el.dataset.pa].age = el.value; save(); $(`[data-pb="${el.dataset.pa}"]`).textContent = el.value ? band(el.value).label : ''; });
  $$('[data-px]').forEach(el => el.onclick = () => { const p = S.players.splice(+el.dataset.px, 1)[0]; S.teams.forEach(t => t.members = t.members.filter(id => id !== p.id)); save(); viewSetup(st); });
  $('#addP').onclick = () => { S.players.push({id:'p' + Math.random().toString(36).slice(2, 8), name:'', age:''}); save(); viewSetup(st); $$('[data-pn]').pop().focus(); };
  $$('#nT button').forEach(b => b.onclick = () => { S.nTeams = +b.dataset.n; save(); viewSetup(st); });
  $$('#tgt button').forEach(b => b.onclick = () => { S.target = +b.dataset.t; save(); viewSetup(st); });
  $$('#lage button').forEach(b => b.onclick = () => { S.littleAge = +b.dataset.a; save(); viewSetup(st); });
  $('#mkT').onclick = () => { if (S.players.filter(p => p.name.trim()).length < S.nTeams) { toast('Add at least one person per team'); return; } makeTeams(); SFX.ding(); viewSetup(st); };
  $$('[data-r]').forEach(c => c.onchange = () => { S.roundsOn[c.dataset.r] = c.checked; save(); viewSetup(st); });
  $$('[data-clip]').forEach(el => el.oninput = () => { S.clips[el.dataset.clip] = el.value.trim(); save(); $(`[data-ok="${el.dataset.clip}"]`).textContent = ytId(el.value) ? '✓' : (el.value.trim() ? '?' : ''); });
  $('#phIn').onchange = async e => { for (const f of e.target.files) { try { PHOTOS.push({img: await shrink(f), a:''}); } catch(_){} }
    if (!savePhotos()) { PHOTOS.pop(); savePhotos(); toast('The browser is full: remove a picture first'); } $('#dPics').open = true; viewSetup(st); $('#dPics').open = true; };
  $$('[data-ph]').forEach(el => el.oninput = () => { PHOTOS[+el.dataset.ph].a = el.value; savePhotos(); });
  $$('[data-phx]').forEach(el => el.onclick = () => { PHOTOS.splice(+el.dataset.phx, 1); savePhotos(); viewSetup(st); $('#dPics').open = true; });
  $('#exp').onclick = () => { const blob = new Blob([JSON.stringify({S, PHOTOS})], {type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'christmas-caper-backup.json'; a.click(); };
  $('#imp').onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (j.S) { S = Object.assign(fresh(), j.S); S.view = 'setup'; save(); } if (j.PHOTOS) { PHOTOS = j.PHOTOS; savePhotos(); } toast('Back-up loaded'); viewSetup(st); } catch(_){ toast('That file could not be read'); } };
  $('#rst').onclick = () => { if (!confirmBox('Start a new game? Scores and played rounds will be cleared.')) return; S.teams.forEach(t => { t.score = 0; t.wedges = []; t.pos = 0; t.next = 0; }); S.done = {}; S.used = {}; S.r = null; S.turn = 0; save(); toast('Scores cleared'); viewSetup(st); };
  $('#go').onclick = () => { ac(); SFX.fanfare(); go('hub'); };
}
function confirmBox(msg){ return window.confirm(msg); }
function shrink(file){ return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const m = 900, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .78)); };
  img.onerror = rej; img.src = url; }); }

/* ================= HUB ================= */
function viewHub(st){
  const on = ROUNDS.filter(r => S.roundsOn[r.id]);
  const lead = S.teams.slice().sort((a, b) => b.score - a.score)[0];
  st.innerHTML = `<div class="wrap"><div class="kicker">The Christmas Caper</div>
  <h1 class="title" style="font-size:2.6em;margin:.15em 0">${Object.keys(S.done).length ? (lead && lead.score ? `${lead.ico} ${esc(lead.name)} lead!` : 'Choose the next round') : 'Let the investigation begin'}</h1>
  <p class="muted" style="margin:0">Pick a round. Played rounds are greyed out but you can play them again.</p>
  <div class="hubgrid">${on.map(r => `<button class="rcard ${S.done[r.id] ? 'done' : ''}" data-go="${r.id}"><span class="n">ROUND ${ROUNDS.indexOf(r) + 1} · ${r.mins} MIN</span><span class="ico">${r.ico}</span><h3>${r.name}</h3><p>${r.blurb}</p></button>`).join('')}</div>
  <div class="row" style="justify-content:center;margin-top:1.4em"><button class="btn gold big" id="fin">🏆 Final scores</button><button class="btn ghost" id="set">⚙️ Setup and teams</button></div></div>`;
  $$('[data-go]').forEach(b => b.onclick = () => { ac(); const id = b.dataset.go; if (!S.r || S.r.id !== id || S.done[id]) { S.r = null; delete S.done[id]; } SFX.reveal(); go('round:' + id); });
  $('#fin').onclick = () => go('final'); $('#set').onclick = () => go('setup');
}
function roundDone(id, msg){
  S.done[id] = true; save(); SFX.fanfare(); confetti();
  const st = $('#stage'), top = S.teams.slice().sort((a, b) => b.score - a.score);
  st.innerHTML = `<div class="qstage"><div class="kicker">Round complete</div><h1 class="title">${msg || 'That\'s the end of the round!'}</h1>
  <div class="teams" style="width:min(100%,60em);margin-top:1em">${top.map((t, i) => `<div class="tcard" style="--tc:${t.col}"><h3>${i + 1}. ${t.ico} ${esc(t.name)}</h3><div style="font-family:var(--fd);font-weight:800;font-size:2.4em">${t.score}</div></div>`).join('')}</div>
  <button class="btn big" id="back" style="margin-top:1em">Next round ➜</button></div>`;
  $('#back').onclick = () => go('hub'); KEYS = {Space:() => go('hub')};
}

/* ================= shared question pieces ================= */
function chip(ti){ const t = team(ti), a = answerer(ti); if (!t) return '';
  return `<div class="answerer" style="--tc:${t.col}">${t.ico} ${esc(t.name)} · <b>${esc(a ? a.name : '')}</b> ${isLittle(a) ? '<span class="lv">LITTLE ELF</span>' : ''}</div>`; }
function awardRow(pts, cb, opts = {}){
  const first = opts.only != null ? [opts.only] : [S.turn, ...S.teams.map((_, i) => i).filter(i => i !== S.turn)];
  return `<div class="award">${first.map(i => `<button data-aw="${i}" style="--tc:${team(i).col}">${i === S.turn ? '✓ Correct · ' : '✓ '}${team(i).ico} ${esc(team(i).name)} +${pts} <span class="keys"><kbd>${i + 1}</kbd></span></button>`).join('')}
  <button data-aw="-1" style="--tc:var(--line2)">✗ ${opts.only != null ? 'Wrong' : 'Nobody'} <span class="keys"><kbd>0</kbd></span></button></div>`;
}
function bindAward(root, pts, cb){
  const fire = i => { if (i >= 0) { addPts(i, pts); SFX.right(); } else SFX.wrong(); cb(i); };
  $$('[data-aw]', root).forEach(b => b.onclick = () => fire(+b.dataset.aw));
  const allowed = $$('[data-aw]', root).map(b => +b.dataset.aw);
  S.teams.forEach((_, i) => { if (allowed.includes(i)) KEYS[String(i + 1)] = () => fire(i); });
  KEYS['0'] = () => fire(-1);
}
/* Little Elf: tap the right picture */
function littleOpts(q, pts, cb, textual){
  const order = shuffle(q.o.map((o, i) => i)); let tries = 0, over = false;
  const html = `<div class="opts">${order.map(i => `<button class="opt ${textual ? 'txt' : ''}" data-o="${i}">${esc(q.o[i])}</button>`).join('')}</div>`;
  const bind = root => $$('[data-o]', root).forEach(b => b.onclick = () => { if (over) return;
    if (+b.dataset.o === q.a) { over = true; b.classList.add('right'); const p = tries ? Math.ceil(pts / 2) : pts; addPts(S.turn, p); SFX.right(); confetti(40); cb(p); }
    else { tries++; b.classList.add('wrong'); b.disabled = true; SFX.boing(); } });
  return {html, bind};
}
function progress(n, of){ return `<div class="progress">QUESTION ${Math.min(n, of)} OF ${of}</div>`; }

/* ================= ROUND 1 · FAMOUS FACES ================= */
function rPics(st){
  if (!S.r || S.r.id !== 'pics') S.r = {id:'pics', n:0, of:S.teams.length * 4, item:null, shown:false};
  const R = S.r;
  if (R.n >= R.of) return roundDone('pics', 'Famous Faces, solved!');
  if (!R.item) { const a = answerer(S.turn);
    if (isLittle(a)) R.item = {k:'l', i:draw('pics.l', PICS.l.length)};
    else { const unusedPh = PHOTOS.map((p, i) => i).filter(i => !(S.used['photos'] || []).includes(i));
      R.item = unusedPh.length ? {k:'ph', i:draw('photos', PHOTOS.length)} : {k:'s', i:draw('pics.s', PICS.s.length)}; }
    R.shown = false; save(); }
  const it = R.item, next = () => { R.item = null; R.n++; advance(); rPics(st); drawScores(); };
  let body = '', ans = '';
  if (it.k === 'l') { const q = PICS.l[it.i], lo = littleOpts(q, POINTS.pics, () => { $('#nx').hidden = false; }, /^\d+$/.test(q.o[0]));
    st.innerHTML = `<div class="qstage">${progress(R.n + 1, R.of)}${chip(S.turn)}<div class="pic">${esc(q.pic)}</div><div class="qtext">${esc(q.q)}</div>${lo.html}<button class="btn big" id="nx" hidden>Next ➜</button></div>`;
    lo.bind(st); $('#nx').onclick = next; KEYS.Space = () => { if (!$('#nx').hidden) next(); }; return; }
  if (it.k === 'ph') { const p = PHOTOS[it.i]; body = `<img class="photo" src="${p.img}" alt="Who is this?"><div class="qtext small">Who is this?</div>`; ans = p.a || '(no answer typed in Setup)'; }
  else { const q = PICS.s[it.i]; body = `<div class="hint">${esc(q.hint)}</div><div class="pic">${esc(q.pic)}</div><div class="qtext small">Who is it?</div>`; ans = q.a; }
  st.innerHTML = `<div class="qstage">${progress(R.n + 1, R.of)}${chip(S.turn)}${body}<div id="rv"></div>
   <div id="ctl"><button class="btn big" id="show">Reveal the answer <span class="keys"><kbd>Space</kbd></span></button></div><p class="keys">Wrong? Pass it to the other team${S.teams.length > 2 ? 's' : ''} for a steal, then give the points below.</p></div>`;
  const show = () => { SFX.reveal(); $('#rv').innerHTML = `<div class="reveal">${esc(ans)}</div>`; $('#ctl').innerHTML = awardRow(POINTS.pics); bindAward(st, POINTS.pics, next); delete KEYS.Space; };
  $('#show').onclick = show; KEYS.Space = show;
}

/* ================= ROUND 2 · SPIN THE PHRASE ================= */
const VOW = 'AEIOU';
function rWheel(st){
  if (!S.r || S.r.id !== 'wheel') S.r = {id:'wheel', left:3, p:null, got:[], phase:'spin', val:null, earn:{}, rot:0};
  const R = S.r;
  if (R.p == null) { if (R.left <= 0) return roundDone('wheel', 'Phrases solved!'); R.p = draw('phr', PHRASES.length); R.got = []; R.tried = []; R.phase = 'spin'; R.val = null; R.earn = {}; save(); }
  const P = PHRASES[R.p].p, letters = [...new Set(P.replace(/[^A-Z]/g, ''))];
  const left = letters.filter(l => !R.got.includes(l)), consLeft = left.filter(l => !VOW.includes(l)), vowLeft = left.filter(l => VOW.includes(l));
  const t = team(S.turn);
  st.innerHTML = `<div class="wheelwrap"><div class="wheelbox"><canvas id="wh" width="900" height="900"></canvas><div class="ptr">🔻</div></div>
   <div style="text-align:center;display:flex;flex-direction:column;gap:.8em;align-items:center">
    <div class="row" style="justify-content:center">${chip(S.turn)}<span class="progress">PUZZLE ${4 - R.left} OF 3</span></div>
    <div class="pcat">${esc(PHRASES[R.p].cat)}</div>
    <div class="puzzle">${P.split(' ').map(w => `<div class="pword">${[...w].map(c => `<div class="tile ${R.got.includes(c) || !/[A-Z]/.test(c) ? '' : 'hid'}" data-l="${c}">${esc(c)}</div>`).join('')}</div>`).join('')}</div>
    <div class="landed" id="landed">${R.phase === 'letter' ? `${R.val} point${R.val > 1 ? 's' : ''} a letter: call a consonant!` : R.phase === 'vowel' ? 'Pick a vowel' : R.phase === 'solved' ? '🎉 Solved!' : `${esc(t.name)}: spin the wheel`}</div>
    <div class="alpha">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => { const v = VOW.includes(c), used = R.got.includes(c) || (R.tried || []).includes(c);
      const en = !used && ((R.phase === 'letter' && !v) || (R.phase === 'vowel' && v)); return `<button class="${v ? 'v' : ''}" data-k="${c}" ${en ? '' : 'disabled'}>${c}</button>`; }).join('')}</div>
    <div class="row" style="justify-content:center">
     ${R.phase === 'solved' ? `<button class="btn big" id="nxp">${R.left > 1 ? 'Next puzzle ➜' : 'Finish the round ➜'}</button>` : `
     <button class="btn big" id="spin" ${R.phase === 'spin' && consLeft.length ? '' : 'disabled'}>🎡 Spin <span class="keys"><kbd>Space</kbd></span></button>
     <button class="btn gold" id="buy" ${R.phase === 'spin' && vowLeft.length && t.score >= 1 ? '' : 'disabled'}>Buy a vowel (1 pt)</button>
     <button class="btn green" id="sOk">✓ Solved it</button><button class="btn ghost" id="sNo">✗ Wrong guess</button>`}
    </div>
    <p class="keys">Type letters on the keyboard too. Solve correctly = +${POINTS.solve}. BANKRUPT loses this puzzle's points.</p>
   </div></div>`;
  drawWheel($('#wh'), R.rot);
  const nextTeam = (msg) => { R.phase = 'spin'; R.val = null; advance(); if (msg) toast(msg); rWheel(st); drawScores(); };
  const pick = c => { const b = $(`[data-k="${c}"]`); if (!b || b.disabled) return;
    const n = [...P].filter(x => x === c).length;
    if (R.phase === 'vowel') { addPts(S.turn, -1); R.earn[S.turn] = (R.earn[S.turn] || 0) - 1; }
    if (!n) { (R.tried = R.tried || []).push(c); SFX.wrong(); save(); return nextTeam(`No ${c}! Over to the next team`); }
    R.got.push(c); save();
    $$(`.tile[data-l="${c}"]`).forEach((el, i) => setTimeout(() => { el.classList.remove('hid'); el.classList.add('flip'); SFX.ding(); }, i * 350));
    if (R.phase === 'letter') { const pts = R.val * n; addPts(S.turn, pts); R.earn[S.turn] = (R.earn[S.turn] || 0) + pts; toast(`${n} × ${c} = +${pts}`); }
    R.phase = 'spin'; save(); setTimeout(() => rWheel(st), n * 350 + 500);
  };
  $$('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k)); KEYS.letter = pick;
  const solved = () => { R.got = letters.slice(); R.phase = 'solved'; addPts(S.turn, POINTS.solve); SFX.fanfare(); confetti(); save(); rWheel(st); };
  if (R.phase === 'solved') { const nx = () => { R.p = null; R.left--; advance(); rWheel(st); drawScores(); }; $('#nxp').onclick = nx; KEYS.Space = nx; return; }
  $('#sOk').onclick = solved; $('#sNo').onclick = () => { SFX.wrong(); nextTeam('Not quite! Next team'); };
  $('#buy').onclick = () => { R.phase = 'vowel'; save(); rWheel(st); };
  const spin = () => { if ($('#spin').disabled) return; $('#spin').disabled = true; ac();
    const seg = 360 / WHEEL.length, target = rnd(WHEEL.length), extra = 360 * (4 + rnd(2)), jit = (Math.random() - .5) * seg * .7;
    const startRot = R.rot, endRot = startRot + extra + ((360 - target * seg + jit) - (startRot % 360) + 720) % 360;
    const t0 = performance.now(), dur = 4200; let lastSeg = -1;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), rot = startRot + (endRot - startRot) * e;
      drawWheel($('#wh'), rot); const s = Math.floor((((360 - rot % 360) + seg / 2) % 360) / seg); if (s !== lastSeg) { lastSeg = s; SFX.tick(); }
      if (k < 1) requestAnimationFrame(step); else land(endRot, target); };
    requestAnimationFrame(step); };
  const land = (rot, i) => { R.rot = rot % 360; const v = WHEEL[i]; save();
    if (v === 'BANKRUPT') { const lost = R.earn[S.turn] || 0; if (lost > 0) addPts(S.turn, -lost); R.earn[S.turn] = 0; SFX.strike(); return nextTeam(`💸 BANKRUPT! ${lost > 0 ? '−' + lost : ''}`); }
    if (v === 'MISS A TURN') { SFX.wrong(); return nextTeam('Miss a turn!'); }
    R.val = v; R.phase = 'letter'; SFX.ding(); save(); rWheel(st); };
  $('#spin').onclick = spin; KEYS.Space = spin;
}
function drawWheel(c, rot){ if (!c) return; const g = c.getContext('2d'), W = c.width, r = W / 2 - 10, n = WHEEL.length, seg = Math.PI * 2 / n;
  const cols = ['#FF4D5E','#3DDC97','#FFC857','#3D8BFF','#B86BFF','#FF8A3D','#00C2D1','#E8ECF8'];
  g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); g.rotate(rot * Math.PI / 180 - Math.PI / 2 - seg / 2 + seg / 2);
  for (let i = 0; i < n; i++) { const v = WHEEL[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * seg - seg / 2, (i + 1) * seg - seg / 2); g.closePath();
    g.fillStyle = v === 'BANKRUPT' ? '#111' : v === 'MISS A TURN' ? '#fff' : cols[i % cols.length]; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0B122C'; g.stroke();
    g.save(); g.rotate(i * seg); g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = v === 'BANKRUPT' ? '#FFC857' : '#0B122C'; g.font = (typeof v === 'number' ? '800 58px ' : '800 30px ') + 'Unbounded, sans-serif';
    g.fillText(typeof v === 'number' ? (v === 15 ? '🎁15' : v) : v === 'BANKRUPT' ? 'BANKRUPT' : 'MISS TURN', r - 22, 0); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * .16, 0, Math.PI * 2); g.fillStyle = '#0B122C'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#00F0FF'; g.stroke();
  g.font = '64px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎄', 0, 4); g.restore(); }

/* ================= ROUND 3 · THE CROWD SAYS ================= */
function rCrowd(st){
  if (!S.r || S.r.id !== 'crowd') S.r = {id:'crowd', n:0, of:Math.min(8, Math.max(4, S.teams.length * 2)), q:null, open:[], x:0, phase:'play'};
  const R = S.r;
  if (R.q == null) { if (R.n >= R.of) return roundDone('crowd', 'The crowd has spoken!'); R.q = draw('crowd', SURVEYS.length); R.open = []; R.x = 0; R.phase = 'play'; save(); }
  const Q = SURVEYS[R.q], pts = c => Math.ceil(c / 10), all = R.open.length === Q.ans.length;
  const others = S.teams.map((_, i) => i).filter(i => i !== S.turn);
  st.innerHTML = `<div class="qstage">${progress(R.n + 1, R.of)}<div class="kicker">We asked 100 elves…</div><div class="qtext">${esc(Q.q)}</div>
   ${R.phase === 'play' ? chip(S.turn) : R.phase === 'steal' ? `<div class="answerer" style="--tc:var(--gold)">🕵️ STEAL! ${others.map(i => team(i).ico + ' ' + esc(team(i).name)).join(' / ')}: one guess</div>` : ''}
   <div class="board">${Q.ans.map(([t, c], i) => `<div class="slot ${R.open.includes(i) ? 'open' : 'hid'}" data-s="${i}"><div class="no">${i + 1}</div><div class="t">${esc(t)}</div><div class="c">${c}</div></div>`).join('')}</div>
   <div class="strikes">${'<span class="strike">✗</span>'.repeat(R.x)}</div>
   <div id="aw"></div>
   <div class="row" style="justify-content:center" id="ctl">${R.phase === 'play' && !all ? `<button class="btn red big" id="xx">✗ Not on the board <span class="keys"><kbd>X</kbd></span></button>` : ''}
    ${R.phase === 'steal' ? `<button class="btn red" id="sf">✗ Steal failed</button>` : ''}
    ${R.phase === 'done' || all ? `<button class="btn ghost" id="ra" ${all ? 'hidden' : ''}>Show the rest</button><button class="btn big" id="nq">Next survey ➜ <span class="keys"><kbd>Space</kbd></span></button>` : ''}</div>
   <p class="keys">Click an answer when a team says it. Each answer is worth its count ÷ 10 (rounded up). Three ✗ and the other team${others.length > 1 ? 's' : ''} can steal.</p></div>`;
  const open = (i, ti) => { if (R.open.includes(i)) return; R.open.push(i); save(); SFX.ding();
    if (ti != null) addPts(ti, pts(Q.ans[i][1])); rCrowd(st); };
  $$('[data-s]').forEach(s => s.onclick = () => { const i = +s.dataset.s; if (R.open.includes(i)) return;
    if (R.phase === 'play') { open(i, S.turn); if (R.open.length === Q.ans.length) { SFX.right(); R.phase = 'done'; save(); rCrowd(st); } }
    else if (R.phase === 'steal') { if (others.length === 1) { open(i, others[0]); R.phase = 'done'; SFX.right(); save(); rCrowd(st); }
      else { $('#aw').innerHTML = `<p class="muted">Who stole it?</p><div class="award">${others.map(o => `<button data-st="${o}" style="--tc:${team(o).col}">${team(o).ico} ${esc(team(o).name)}</button>`).join('')}</div>`;
        $$('[data-st]').forEach(b => b.onclick = () => { open(i, +b.dataset.st); R.phase = 'done'; SFX.right(); save(); rCrowd(st); }); } }
    else open(i, null); });
  const strike = () => { if (R.phase !== 'play') return; R.x++; SFX.strike(); if (R.x >= 3) R.phase = 'steal'; save(); rCrowd(st); };
  if ($('#xx')) { $('#xx').onclick = strike; KEYS.X = strike; }
  if ($('#sf')) $('#sf').onclick = () => { SFX.wrong(); R.phase = 'done'; save(); rCrowd(st); };
  if ($('#ra')) $('#ra').onclick = () => { Q.ans.forEach((_, i) => { if (!R.open.includes(i)) R.open.push(i); }); SFX.reveal(); save(); rCrowd(st); };
  if ($('#nq')) { const nq = () => { R.q = null; R.n++; advance(); rCrowd(st); drawScores(); }; $('#nq').onclick = nq; KEYS.Space = nq; }
}

/* ================= ROUND 4 · HEX HUNT ================= */
const HROWS = 4, HCOLS = 5;
function rHex(st){
  const two = S.teams.length === 2;
  if (!S.r || S.r.id !== 'hex') S.r = {id:'hex', L:shuffle(Object.keys(HEX)).slice(0, HROWS * HCOLS), own:Array(HROWS * HCOLS).fill(-1), sel:-1, asked:{}, shown:false, little:false, win:null};
  const R = S.r;
  const w = Math.round(Math.min(innerWidth * (innerWidth > 1100 ? .075 : .14), innerHeight * .15)), h = Math.round(w * 1.1547);
  const GW = HCOLS * w + w / 2 + 8, GH = h + (HROWS - 1) * h * .75 + 8;
  const xy = i => { const r = Math.floor(i / HCOLS), c = i % HCOLS; return [c * w + (r % 2 ? w / 2 : 0) + 4, r * h * .75 + 4]; };
  const sel = R.sel, L = sel >= 0 ? R.L[sel] : null, asked = L ? (R.asked[L] || 0) : 0;
  const lv = L ? (R.little ? 'l' : (asked % 2 ? 'l' : 's')) : 's', Q = L ? HEX[L][lv] : null;
  st.innerHTML = `<div class="hexwrap"><div style="display:flex;flex-direction:column;align-items:center;gap:.6em">
    ${two ? `<div class="row" style="font-size:.85em"><span class="answerer" style="--tc:${team(0).col}">${team(0).ico} ${esc(team(0).name)}: link LEFT ↔ RIGHT</span><span class="answerer" style="--tc:${team(1).col}">${team(1).ico} ${esc(team(1).name)}: link TOP ↕ BOTTOM</span></div>` : `<div class="answerer" style="--tc:var(--gold)">Most hexes wins · +${POINTS.hex} each</div>`}
    <div class="hexgrid" style="width:${GW}px;height:${GH}px;--hw:${w}px;--hh:${h}px;font-size:${w / 110}em">
    ${R.L.map((l, i) => { const [x, y] = xy(i), o = R.own[i]; return `<button class="hex ${o >= 0 ? 'own' : ''} ${i === sel ? 'sel' : ''} ${R.win && R.win.path.includes(i) ? 'win' : ''}" style="left:${x}px;top:${y}px;${o >= 0 ? '--tc:' + team(o).col : ''}" data-h="${i}"><span>${l}</span></button>`; }).join('')}</div>
    ${two ? `<div class="keys">Edges: ${team(0).ico} left and right · ${team(1).ico} top and bottom</div>` : ''}
   </div>
   <div class="card hexq">${R.win ? `<div class="kicker">We have a winner</div><h2 style="font-size:1.8em;color:${team(R.win.t).col}">${team(R.win.t).ico} ${esc(team(R.win.t).name)} linked across!</h2><button class="btn big" id="end">Finish the round ➜</button>`
     : L ? `<div class="kicker">Letter ${L}</div><div class="qtext small">${esc(Q[0])}</div><div id="rv"></div>
       <label class="row" style="font-size:.8em;justify-content:center"><input type="checkbox" id="lt" ${lv === 'l' ? 'checked' : ''}> Little Elf version</label>
       <div id="ctl"><button class="btn big" id="show">Reveal <span class="keys"><kbd>Space</kbd></span></button></div><button class="btn ghost" id="cx">Cancel</button>`
     : `<div class="kicker">${chip(S.turn)}</div><div class="qtext small">Pick a letter</div><p class="muted">The team whose turn it is chooses a hex. Then anyone can shout the answer: first right answer wins the hex. ${R.own.every(o => o >= 0) ? '' : ''}</p><button class="btn ghost" id="end">End the round</button>`}
   </div></div>`;
  $$('[data-h]').forEach(b => b.onclick = () => { if (R.win) return; const i = +b.dataset.h; if (R.own[i] >= 0) return; R.sel = i; R.little = false; SFX.tick(); save(); rHex(st); });
  if ($('#end')) $('#end').onclick = () => roundDone('hex', R.win ? `${team(R.win.t).name} win Hex Hunt!` : 'Hex Hunt complete!');
  if (!L || R.win) { if (R.win) KEYS.Space = () => $('#end').click(); return; }
  $('#lt').onchange = e => { R.little = e.target.checked; save(); rHex(st); };
  $('#cx').onclick = () => { R.sel = -1; save(); rHex(st); };
  const show = () => { SFX.reveal(); $('#rv').innerHTML = `<div class="reveal" style="font-size:2em">${esc(Q[1])}</div>`;
    $('#ctl').innerHTML = `<p class="muted" style="margin:.2em">Who got it?</p>` + awardRow(POINTS.hex);
    bindAward(st, POINTS.hex, ti => { R.asked[L] = asked + 1;
      if (ti >= 0) { R.own[sel] = ti; const p = two ? path(ti) : null; if (p) { R.win = {t:ti, path:p}; addPts(ti, POINTS.hexWin); confetti(); setTimeout(SFX.fanfare, 300); }
        S.turn = ti; }
      R.sel = -1; save(); if (!R.win && R.own.every(o => o >= 0)) return roundDone('hex', 'The board is full!'); rHex(st); drawScores(); }); delete KEYS.Space; };
  $('#show').onclick = show; KEYS.Space = show;
  function nb(i){ const r = Math.floor(i / HCOLS), c = i % HCOLS, d = r % 2 ? [[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]] : [[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]];
    return d.map(([dr, dc]) => [r + dr, c + dc]).filter(([a, b]) => a >= 0 && a < HROWS && b >= 0 && b < HCOLS).map(([a, b]) => a * HCOLS + b); }
  function path(ti){ const isStart = i => ti === 0 ? i % HCOLS === 0 : i < HCOLS, isEnd = i => ti === 0 ? i % HCOLS === HCOLS - 1 : i >= (HROWS - 1) * HCOLS;
    const prev = {}, q = []; R.own.forEach((o, i) => { if (o === ti && isStart(i)) { q.push(i); prev[i] = -1; } });
    while (q.length) { const i = q.shift(); if (isEnd(i)) { const p = []; for (let k = i; k !== -1; k = prev[k]) p.push(k); return p; }
      for (const j of nb(i)) if (R.own[j] === ti && !(j in prev)) { prev[j] = i; q.push(j); } } return null; }
}

/* ================= ROUND 5 · SCREEN & SOUND ================= */
function ytId(u){ if (!u) return null; const m = String(u).match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : null; }
function ytStart(u){ const m = String(u || '').match(/[?&#](?:t|start)=(\d+h)?(\d+m)?(\d+)s?/); if (!m) return 0; return (parseInt(m[1]) || 0) * 3600 + (parseInt(m[2]) || 0) * 60 + (+m[3] || 0); }
function rSound(st){
  if (!S.r || S.r.id !== 'sound') S.r = {id:'sound', n:0, of:S.teams.length * 3, c:null, playing:false};
  const R = S.r;
  if (R.n >= R.of) return roundDone('sound', 'That\'s a wrap!');
  if (R.c == null) { const little = isLittle(answerer(S.turn)); R.c = draw('clips', CLIPS.length, i => !!CLIPS[i].kid === little); R.playing = false; save(); }
  const C = CLIPS[R.c], url = S.clips[C.id], id = ytId(url);
  const next = () => { R.c = null; R.n++; advance(); rSound(st); drawScores(); };
  st.innerHTML = `<div class="qstage">${progress(R.n + 1, R.of)}${chip(S.turn)}<div class="qtext small">${C.kid ? '🧸 ' : ''}${esc(C.q)}</div>
   <div class="player" id="pl"><div class="cover" id="cv"><div style="display:grid;gap:1em;justify-items:center"><div class="eq">${Array.from({length:9}, (_, i) => `<i style="animation-delay:${i * .11}s;${R.playing ? '' : 'animation-play-state:paused'}"></i>`).join('')}</div>
     <div class="era">${R.playing ? 'LISTEN…' : id ? 'PRESS PLAY' : 'NO LINK ADDED YET'}</div></div></div></div>
   <div id="rv"></div>
   <div class="row" style="justify-content:center" id="ctl">
    ${id ? `<button class="btn green big" id="play">${R.playing ? '↺ Play again' : '▶ Play'}</button>` : `<a class="btn ghost" href="https://www.youtube.com/results?search_query=${encodeURIComponent(C.s)}" target="_blank" rel="noopener">Open on YouTube ↗</a>`}
    <button class="btn big" id="show">Reveal <span class="keys"><kbd>Space</kbd></span></button><button class="btn ghost" id="skip">Skip this one</button></div>
   ${id ? '' : '<p class="note">Tip: add a link for this clip in Setup, section 4, and it will play here with the picture hidden.</p>'}</div>`;
  const mount = () => { $$('#pl iframe').forEach(f => f.remove()); const f = document.createElement('iframe');
    f.allow = 'autoplay; encrypted-media'; f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&controls=0&rel=0&modestbranding=1&start=${ytStart(url)}`; $('#pl').appendChild(f); };
  if (id) $('#play').onclick = () => { R.playing = true; save(); mount(); $('#play').textContent = '↺ Play again'; $$('.eq i').forEach(i => i.style.animationPlayState = 'running'); $('.era').textContent = 'LISTEN…'; };
  $('#skip').onclick = () => { R.c = null; save(); rSound(st); };
  const show = () => { SFX.reveal(); $('#cv').classList.add('gone'); if (id && !$('#pl iframe')) mount();
    $('#rv').innerHTML = `<div class="reveal">${esc(C.a)}</div><div class="era">${C.yr}</div>`; $('#ctl').innerHTML = awardRow(POINTS.sound); bindAward(st, POINTS.sound, next); delete KEYS.Space; };
  $('#show').onclick = show; KEYS.Space = show;
}

/* ================= ROUND 6 · THE EVIDENCE BOARD ================= */
const TRACK = (() => { const p = []; for (let c = 0; c < 7; c++) p.push([0, c]); for (let r = 1; r < 7; r++) p.push([r, 6]); for (let c = 5; c >= 0; c--) p.push([6, c]); for (let r = 5; r >= 1; r--) p.push([r, 0]); return p; })();
const CELL = (() => { let k = 1; return TRACK.map((_, i) => i === 0 ? {start:true, cat:5} : i % 4 === 2 ? {hq:true, cat:(i - 2) / 4} : {cat:(k++ * 5) % 6}); })();
function rBoard(st){
  if (!S.r || S.r.id !== 'board') { S.r = {id:'board', phase:'roll', die:null, q:null}; S.teams.forEach(t => { t.pos = 0; t.wedges = []; }); }
  const R = S.r, t = team(S.turn), a = answerer(S.turn);
  const cs = Math.floor(Math.min(innerHeight * .095, innerWidth * (innerWidth > 1100 ? .055 : .12)));
  const winner = S.teams.findIndex(x => x.wedges.length >= S.target);
  const cell = CELL[t.pos], cat = CATS[cell.cat];
  let centre = '';
  if (winner >= 0) centre = `<div class="kicker">Case closed</div><h2 style="font-size:1.6em;color:${team(winner).col}">${team(winner).ico} ${esc(team(winner).name)} win the Evidence Board!</h2><button class="btn big" id="fin">Final scores ➜</button>`;
  else if (R.phase === 'roll' || R.phase === 'moving') centre = `${chip(S.turn)}<div class="die ${R.phase === 'moving' ? 'roll' : ''}" id="die">${R.die || '🎲'}</div><button class="btn big" id="roll" ${R.phase === 'moving' ? 'disabled' : ''}>Roll the dice <span class="keys"><kbd>Space</kbd></span></button>`;
  else if (R.phase === 'q') { const Q = R.q.k === 'l' ? BANK[cat.id].l[R.q.i] : BANK[cat.id].s[R.q.i];
    centre = `<span class="catchip" style="--cc:${cat.col}">${cat.ico} ${cat.name}${cell.hq && !t.wedges.includes(cat.id) ? ' · BADGE QUESTION' : ''}</span>${chip(S.turn)}<div class="qtext small" style="font-size:1.5em">${esc(Q.q)}</div><div id="qa"></div>`; }
  st.innerHTML = `<div class="bwrap"><div class="track" style="--cs:${cs}px">
   ${TRACK.map(([r, c], i) => { const C = CELL[i], k = CATS[C.cat]; return `<div class="cell ${C.hq ? 'hq' : ''} ${C.start ? 'start' : ''}" style="grid-row:${r + 1};grid-column:${c + 1};--cc:${C.start ? '#FFC857' : k.col}" title="${C.start ? 'Start · roll again' : k.name}">${C.start ? '🎁' : C.hq ? k.ico : `<span class="ci">${k.ico}</span>`}<div class="tokens">${S.teams.map((x, j) => x.pos === i ? `<span class="tok" style="--tc:${x.col}">${x.ico}</span>` : '').join('')}</div></div>`; }).join('')}
   <div class="centre" style="font-size:${Math.round(cs * .24)}px">${centre}</div></div>
   <div style="display:grid;gap:1em"><div class="card"><div class="kicker" style="margin-bottom:.5em">Badges · first to ${S.target} wins</div><div class="wt">${S.teams.map(x => `<div class="wtrow" style="--tc:${x.col}"><b>${x.ico} ${esc(x.name)}</b><div class="wbadges">${CATS.map(c => `<span class="${x.wedges.includes(c.id) ? 'got' : ''}" style="--cc:${c.col}" title="${c.name}">${c.ico}</span>`).join('')}</div></div>`).join('')}</div></div>
   <div class="card"><div class="legend">${CATS.map(c => `<span style="--cc:${c.col}"><i></i>${c.ico} ${c.name}</span>`).join('')}</div><p class="note" style="margin:.7em 0 0">Land on a big square with a picture and answer right to win that badge (+${POINTS.wedge}). Every right answer is +${POINTS.board}. 🎁 = roll again.</p>
   <button class="btn ghost" id="end" style="margin-top:.6em">End the game here</button></div></div></div>`;
  $('#end').onclick = () => { S.done.board = true; save(); go('final'); };
  if (winner >= 0) { $('#fin').onclick = () => { S.done.board = true; save(); go('final'); }; KEYS.Space = () => $('#fin').click(); return; }
  if (R.phase === 'roll') { const roll = () => { if (R.phase !== 'roll') return; R.phase = 'moving'; const d = 1 + rnd(6); SFX.roll(); $('#die').classList.add('roll'); $('#roll').disabled = true;
      let f = 0; const spin = setInterval(() => { $('#die').textContent = 1 + rnd(6); if (++f > 6) { clearInterval(spin); $('#die').textContent = d; R.die = d; move(d); } }, 80); };
    $('#roll').onclick = roll; KEYS.Space = roll; }
  function move(d){ let k = 0; const step = () => { t.pos = (t.pos + 1) % TRACK.length; k++; SFX.tick();
      const tk = $$('.tok').length; rBoardTokens(); if (k < d) setTimeout(step, 260); else setTimeout(arrive, 350); }; setTimeout(step, 300); }
  function rBoardTokens(){ $$('.cell').forEach((el, i) => { el.querySelector('.tokens').innerHTML = S.teams.map((x) => x.pos === i ? `<span class="tok" style="--tc:${x.col}">${x.ico}</span>` : '').join(''); }); }
  function arrive(){ const C = CELL[t.pos];
    if (C.start) { R.phase = 'roll'; R.die = null; save(); toast('🎁 Roll again!'); SFX.ding(); return rBoard(st); }
    const cid = CATS[C.cat].id, little = isLittle(a); R.q = {k:little ? 'l' : 's', i:draw('b.' + cid + (little ? '.l' : '.s'), BANK[cid][little ? 'l' : 's'].length)}; R.phase = 'q'; save(); SFX.reveal(); rBoard(st); }
  if (R.phase === 'q') { const Q = R.q.k === 'l' ? BANK[cat.id].l[R.q.i] : BANK[cat.id].s[R.q.i], badge = cell.hq && !t.wedges.includes(cat.id);
    const finish = ok => { if (ok && badge) { t.wedges.push(cat.id); addPts(S.turn, POINTS.wedge); toast(`${cat.ico} ${cat.name} badge!`); setTimeout(SFX.fanfare, 400);
        if (t.wedges.length >= S.target) { addPts(S.turn, POINTS.boardWin); confetti(); save(); return rBoard(st); } }
      R.phase = 'roll'; R.die = null; R.q = null; advance(); save(); rBoard(st); drawScores(); };
    if (R.q.k === 'l') { const lo = littleOpts(Q, POINTS.board, () => { $('#qa').insertAdjacentHTML('beforeend', '<button class="btn big" id="nx" style="margin-top:.6em">Next ➜</button>'); $('#nx').onclick = () => finish(true); KEYS.Space = () => finish(true); });
      $('#qa').innerHTML = lo.html; $$('.opt', st).forEach(o => o.style.fontSize = '3.2em'); lo.bind(st); }
    else { const show = () => { SFX.reveal(); $('#qa').innerHTML = `<div class="reveal" style="font-size:1.7em">${esc(Q.a)}</div><div id="aw2"></div>`;
        $('#aw2').innerHTML = awardRow(POINTS.board, null, {only:S.turn}); bindAward(st, POINTS.board, ti => finish(ti >= 0)); delete KEYS.Space; };
      $('#qa').innerHTML = `<button class="btn big" id="show">Reveal <span class="keys"><kbd>Space</kbd></span></button>`; $('#show').onclick = show; KEYS.Space = show; }
  }
}

/* ================= FINAL ================= */
function viewFinal(st){
  const top = S.teams.slice().sort((a, b) => b.score - a.score);
  const order = top.length >= 3 ? [top[1], top[0], top[2], ...top.slice(3)] : [top[1], top[0]].filter(Boolean);
  const hgt = t => 4 + 10 * (t.score / Math.max(1, top[0].score));
  st.innerHTML = `<div class="qstage"><div class="kicker">Case closed · final scores</div>
   <h1 class="title">${top[0] ? `${top[0].ico} <span style="color:${top[0].col}">${esc(top[0].name)}</span> win the<br><span class="g">Christmas Caper!</span>` : ''}</h1>
   <div class="podium">${order.map(t => `<div class="pod" style="--tc:${t.col}"><div style="font-size:2.4em">${t === top[0] ? '🏆' : t.ico}</div><div class="nm">${esc(t.name)}</div><div class="muted" style="font-size:.75em;max-width:14em">${t.members.map(id => esc(player(id)?.name)).join(', ')}</div><div class="block" style="height:${hgt(t)}em">${t.score}</div></div>`).join('')}</div>
   <div class="row" style="justify-content:center;margin-top:1.2em"><button class="btn ghost" id="hub">☰ Back to the rounds</button></div>
   <p class="muted">Merry Christmas from Maths Forensics! 🎄</p></div>`;
  $('#hub').onclick = () => go('hub'); SFX.fanfare(); confetti(); setTimeout(() => confetti(), 1500);
}

/* ================= snow and confetti ================= */
function snow(){ const c = $('#snow'), g = c.getContext('2d'); let W, H, F = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; F = Array.from({length:Math.round(W / 14)}, () => ({x:Math.random() * W, y:Math.random() * H, r:1 + Math.random() * 2.6, s:.3 + Math.random() * .9, d:Math.random() * 6})); };
  size(); addEventListener('resize', size);
  const tick = () => { g.clearRect(0, 0, W, H); if (S.snow) { g.fillStyle = 'rgba(255,255,255,.75)'; for (const f of F) { f.y += f.s; f.x += Math.sin((f.y + f.d * 50) / 60) * .4; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); } } requestAnimationFrame(tick); };
  requestAnimationFrame(tick); }
let CONF = [];
function confetti(n = 160){ const c = $('#confetti'), g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#FF4D5E','#3DDC97','#FFC857','#00F0FF','#ffffff','#B86BFF'], run = !CONF.length;
  for (let i = 0; i < n; i++) CONF.push({x:innerWidth / 2 + (Math.random() - .5) * innerWidth * .6, y:innerHeight * .35, vx:(Math.random() - .5) * 14, vy:-6 - Math.random() * 10, r:Math.random() * 6, w:6 + Math.random() * 8, c:cols[rnd(cols.length)], life:0});
  if (!run) return;
  const tick = () => { g.clearRect(0, 0, c.width, c.height); CONF = CONF.filter(p => p.life < 200 && p.y < c.height + 20);
    for (const p of CONF) { p.vy += .3; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .1; p.life++; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore(); }
    if (CONF.length) requestAnimationFrame(tick); else g.clearRect(0, 0, c.width, c.height); };
  requestAnimationFrame(tick); }

/* ---------- start ---------- */
shell();
if (S.view !== 'setup' && !S.teams.length) S.view = 'setup';
render();
addEventListener('resize', () => { if (/round:(hex|board)/.test(S.view)) render(); });
