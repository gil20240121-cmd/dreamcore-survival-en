const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const items = [
  { id: 'camera', icon: '▣', name: 'Disposable Camera', type: 'memory', cost: 3, weight: 1, desc: 'Seven shots left. Photograph what is not there. Memory +12.' },
  { id: 'tape', icon: '◫', name: 'Reversed Cassette', type: 'memory', cost: 2, weight: 1, desc: "Tomorrow's announcements are recorded inside. Signal +15." },
  { id: 'blanket', icon: '▧', name: 'Nap-Time Blanket', type: 'survival', cost: 3, weight: 2, desc: 'It smells of sunlight and detergent. Warmth +18.' },
  { id: 'soda', icon: '◧', name: 'Expired Orange Soda', type: 'survival', cost: 1, weight: 1, desc: 'It recalls a summer that never happened. Awake +10.' },
  { id: 'chalk', icon: '╱', name: 'Red Chalk', type: 'strange', cost: 2, weight: 0.5, desc: 'Mark the way you came. Signal +8.' },
  { id: 'balloon', icon: '●', name: 'Balloon That Never Falls', type: 'strange', cost: 4, weight: 0.5, desc: 'It drifts toward the exit, but fears the intercom. Memory +10.' },
];

const events = [
  {
    place: 'The Pool Without Water', weather: 'INDOOR DRIZZLE / DEPTH 14cm', title: 'The intercom is calling your name',
    copy: 'Your homeroom teacher speaks through the ceiling. School is over, she says. Every student must leave through the deep end. But you remember this school never had a pool.',
    choices: [
      { text: 'Answer, “I am here.”', hint: 'SIGNAL +12 / AWAKE −8', delta: { signal: 12, awake: -8 } },
      { text: 'Dive under and wait for silence', hint: 'WARMTH −15 / MEMORY +8', delta: { warmth: -15, memory: 8 } },
      { text: 'Follow the wall toward the changing room', hint: 'AWAKE +5 / SIGNAL −5', delta: { awake: 5, signal: -5 } },
    ]
  },
  {
    place: 'The Corridor Without End', weather: 'FLUORESCENT FLICKER / 19°C', title: 'The same afternoon waits behind every door',
    copy: 'Outside the windows, time has stopped ten minutes before dismissal. The room numbers run from Class 1 to Class 99. Behind the eighth door, someone recites a lesson in your voice.',
    choices: [
      { text: 'Open the eighth door', hint: 'MEMORY +15 / AWAKE −10', delta: { memory: 15, awake: -10 } },
      { text: 'Draw a sun on the door in red', hint: 'TRUST INSTINCT / SIGNAL +10', delta: { signal: 10, memory: 3 } },
      { text: 'Close your eyes and count to Day Eight', hint: 'WARMTH +6 / SIGNAL −8', delta: { warmth: 6, signal: -8 } },
    ]
  },
  {
    place: 'The Unattended Playground', weather: 'HOLIDAY SUN / NO SHADOWS', title: 'The carousel remembers your birthday',
    copy: 'Faded horses circle slowly. A cake waits in the ticket booth, but the number of candles changes whenever you look away. The red slide descends into the grass beyond the park.',
    choices: [
      { text: 'Blow out every candle', hint: 'AWAKE +16 / MEMORY −7', delta: { awake: 16, memory: -7 } },
      { text: 'Ride the horse with no name', hint: 'MEMORY +12 / WARMTH −8', delta: { memory: 12, warmth: -8 } },
      { text: 'Climb the red slide', hint: 'SIGNAL +15 / AWAKE −5', delta: { signal: 15, awake: -5 } },
    ]
  },
  {
    place: 'The Forgotten Living Room', weather: 'TELEVISION STATIC / 03:70', title: 'The television is showing you after you wake',
    copy: "On screen, you sit on a bed you do not know, holding a key you have never seen. Tomorrow's date glows in the corner. Something behind the sofa is breathing very softly.",
    choices: [
      { text: 'Memorize the shape of the key', hint: 'MEMORY +18 / SIGNAL −6', delta: { memory: 18, signal: -6 } },
      { text: 'Pull the television plug', hint: 'AWAKE +12 / WARMTH −6', delta: { awake: 12, warmth: -6 } },
      { text: 'Turn around and look', hint: 'SIGNAL +8 / AWAKE −12', delta: { signal: 8, awake: -12 } },
    ]
  },
  {
    place: 'The Door at the End of the Grass', weather: 'NO WIND / DAWN IN 01:13', title: 'The handle is warmer than your hand',
    copy: 'Breakfast drifts through the gap beneath the door. The intercom has finally gone quiet. You remember: the door never kept you here. You kept refusing to learn what waited outside.',
    choices: [
      { text: 'Open the door', hint: 'REQUIRES ENOUGH MEMORY', delta: { memory: 5, awake: 5 } },
      { text: 'Knock three times and wait', hint: 'SIGNAL +10 / WARMTH −4', delta: { signal: 10, warmth: -4 } },
      { text: 'Leave your belongings at the threshold', hint: 'AWAKE +10', delta: { awake: 10 } },
    ]
  },
];

let state = {
  screen: 'landing', coins: 12, weight: 0, selected: {}, event: 0,
  stats: { awake: 82, warmth: 76, memory: 64, signal: 48 }, choices: [], sound: false
};

const modalCopy = {
  archive: `<div class="modal-body"><p class="eyebrow">LOCAL DREAM ARCHIVE</p><h2>Dream Archive</h2><div class="archive-entry"><b>Record 08: The Door Beyond the Pool</b><small>STATUS: INTERMITTENT SIGNAL / LOCATION UNKNOWN</small></div><div class="archive-entry"><b>Record 07: The September School Never Began</b><small>STATUS: CORRUPTED / 00:43 REMAINS</small></div><p>These records exist only in this browser. Clear its data and they will disappear like ordinary dreams.</p></div>`,
  guide: `<div class="modal-body"><p class="eyebrow">SURVIVAL MANUAL</p><h2>Survival Rules</h2><ol><li>Do not let any status reach zero.</li><li>The intercom knows your name, but not who you are.</li><li>Red objects are usually close to the exit.</li><li>A repeated place does not mean you took the wrong path.</li><li>If someone asks what day it is, answer “Day Eight.”</li></ol></div>`,
  about: `<div class="modal-body"><p class="eyebrow">ABOUT THIS RECORD</p><h2>About the Record</h2><p><em>The Eighth Dream</em> is an original dreamcore adventure and survival prototype for the browser. Choose what to carry, manage wakefulness, warmth, memory and signal, and find a way out of a childhood place that remembers itself incorrectly.</p><p>No real location is being reconstructed. It is safe to enter the dream.</p></div>`
};

function go(screen) {
  $$('.screen').forEach(el => el.classList.toggle('is-active', el.id === screen));
  state.screen = screen;
  save();
  window.scrollTo(0, 0);
}

function save() { localStorage.setItem('dream08-save', JSON.stringify(state)); }
function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1800);
}

function renderItems(filter = 'all') {
  $('#item-grid').innerHTML = items.filter(i => filter === 'all' || i.type === filter).map(item => {
    const amount = state.selected[item.id] || 0;
    return `<article class="item-card ${amount ? 'is-selected' : ''}" data-id="${item.id}">
      <div class="item-top"><div class="item-icon">${item.icon}</div><div class="item-meta">${item.cost} MEMORY ${item.cost === 1 ? 'COIN' : 'COINS'}<br>${item.weight}kg</div></div>
      <h3>${item.name}</h3><p>${item.desc}</p>
      <div class="item-stepper"><button data-change="-1" aria-label="Remove ${item.name}">−</button><span>${amount}</span><button data-change="1" aria-label="Add ${item.name}">＋</button></div>
    </article>`;
  }).join('');
}

function changeItem(id, delta) {
  const item = items.find(i => i.id === id); const current = state.selected[id] || 0;
  if (delta > 0 && current >= 1) return toast('You may carry only one of each dream object.');
  if (delta > 0 && state.coins < item.cost) return toast('Not enough memory coins.');
  if (delta > 0 && state.weight + item.weight > 8) return toast('Your bag is already too heavy.');
  const next = Math.max(0, current + delta); const actual = next - current;
  state.selected[id] = next;
  state.coins -= item.cost * actual; state.weight += item.weight * actual;
  $('#coin-count').textContent = state.coins; $('#weight-count').textContent = state.weight;
  const count = Object.values(state.selected).filter(Boolean).length;
  $('#selected-summary').textContent = count ? `${count} ${count === 1 ? 'ITEM' : 'ITEMS'} SELECTED · ${state.coins} MEMORY COINS LEFT` : 'YOUR BAG IS STILL EMPTY';
  renderItems($('.category-row .is-active').dataset.filter); save();
}

function applyItemBonuses() {
  Object.entries(state.selected).forEach(([id, amount]) => {
    if (!amount) return;
    if (id === 'camera') state.stats.memory += 12;
    if (id === 'tape') state.stats.signal += 15;
    if (id === 'blanket') state.stats.warmth += 18;
    if (id === 'soda') state.stats.awake += 10;
    if (id === 'chalk') state.stats.signal += 8;
    if (id === 'balloon') state.stats.memory += 10;
  });
  Object.keys(state.stats).forEach(k => state.stats[k] = Math.min(100, state.stats[k]));
}

function startGame() {
  state.event = 0; state.choices = []; state.stats = { awake: 82, warmth: 76, memory: 64, signal: 48 };
  applyItemBonuses(); renderEvent(); go('game');
}

function renderEvent() {
  const event = events[state.event];
  $('#node-number').textContent = String(state.event + 1).padStart(2, '0');
  $('#event-index').textContent = String(state.event + 1).padStart(3, '0');
  $('#location-name').textContent = event.place; $('#weather-label').textContent = event.weather;
  $('#scene-title').textContent = event.title; $('#scene-copy').textContent = event.copy;
  $('#choices').innerHTML = event.choices.map((c, i) => `<button class="choice-btn" data-choice="${i}"><span>${c.text}</span><small>${c.hint}</small></button>`).join('');
  $('#progress-track').innerHTML = events.map((_, i) => `<i class="${i <= state.event ? 'done' : ''}"></i>`).join('');
  $('#pack-count').textContent = Object.values(state.selected).filter(Boolean).length;
  renderStats();
}

function renderStats() {
  $$('.vital').forEach(el => {
    const value = Math.max(0, Math.min(100, state.stats[el.dataset.stat]));
    $('i', el).style.setProperty('--value', `${value}%`); $('b', el).textContent = Math.round(value);
    el.classList.toggle('is-low', value < 30);
  });
}

function choose(index) {
  const choice = events[state.event].choices[index];
  Object.entries(choice.delta).forEach(([key, value]) => state.stats[key] = Math.max(0, Math.min(100, state.stats[key] + value)));
  state.choices.push(index); renderStats(); save();
  const failed = Object.values(state.stats).some(value => value <= 0);
  setTimeout(() => {
    if (failed || state.event === events.length - 1) return finish(failed);
    state.event += 1; renderEvent();
    $('#scene-bg').animate([{filter:'brightness(.15) blur(5px)'},{filter:'brightness(.42) saturate(.7)'}], {duration:800});
    save();
  }, 420);
}

function finish(failed = false) {
  const average = Math.round(Object.values(state.stats).reduce((a,b) => a+b, 0) / 4);
  $('#ending-title').innerHTML = failed ? 'In the corridor,<br>you forget your own name.' : 'Beyond the door,<br>you hear the morning bell.';
  $('#ending-text').textContent = failed ? 'The recording ends without warning. Next time, perhaps you will bring something else.' : (average > 75 ? 'You wake. A short piece of red chalk lies beside your pillow.' : 'You do not wake completely. This time, the door stays slightly open.');
  const labels = { awake:'AWAKE', warmth:'WARMTH', memory:'MEMORY', signal:'SIGNAL' };
  $('#ending-stats').innerHTML = Object.entries(state.stats).map(([k,v]) => `<span><b>${Math.round(v)}</b>${labels[k]}</span>`).join('');
  localStorage.removeItem('dream08-save'); go('ending');
}

function openPack() {
  const chosen = items.filter(i => state.selected[i.id]);
  $('#pack-items').innerHTML = chosen.length ? chosen.map(i => `<div class="pack-row"><span>${i.icon}　${i.name}</span><small>${i.weight}kg</small></div>`).join('') : '<p>Your bag holds only a little damp air.</p>';
  $('#pack-drawer').classList.add('is-open'); $('#pack-drawer').setAttribute('aria-hidden', 'false');
}

let audioCtx, ambientGain;
function toggleSound() {
  state.sound = !state.sound; $('#sound-btn').innerHTML = `<span>◖</span> AMBIENCE: ${state.sound ? 'ON' : 'OFF'}`;
  if (state.sound) {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    ambientGain = audioCtx.createGain(); ambientGain.gain.value = .025; ambientGain.connect(audioCtx.destination);
    [55, 82.5, 110].forEach((f, i) => { const o = audioCtx.createOscillator(); const g = audioCtx.createGain(); o.type = i === 1 ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = .18 / (i + 1); o.connect(g).connect(ambientGain); o.start(); });
  } else if (ambientGain) { ambientGain.gain.setTargetAtTime(0, audioCtx.currentTime, .15); }
  save();
}

function resetState() {
  state = { screen:'landing', coins:12, weight:0, selected:{}, event:0, stats:{awake:82,warmth:76,memory:64,signal:48}, choices:[], sound:false };
  localStorage.removeItem('dream08-save'); renderItems(); go('landing'); $('#continue-btn').hidden = true;
}

$('#start-btn').addEventListener('click', () => go('story'));
$('#continue-btn').addEventListener('click', () => go(state.screen === 'landing' ? 'story' : state.screen));
$('#to-loadout').addEventListener('click', () => go('loadout'));
$('#depart-btn').addEventListener('click', startGame);
$('#restart-btn').addEventListener('click', resetState);
$('#sound-btn').addEventListener('click', toggleSound);
$('#pack-btn').addEventListener('click', openPack);
$('.drawer-close').addEventListener('click', () => { $('#pack-drawer').classList.remove('is-open'); $('#pack-drawer').setAttribute('aria-hidden','true'); });
$('#item-grid').addEventListener('click', e => { const btn = e.target.closest('[data-change]'); if (btn) changeItem(btn.closest('.item-card').dataset.id, Number(btn.dataset.change)); });
$('#choices').addEventListener('click', e => { const btn = e.target.closest('[data-choice]'); if (btn) choose(Number(btn.dataset.choice)); });
$$('[data-go]').forEach(btn => btn.addEventListener('click', () => go(btn.dataset.go)));
$$('[data-modal]').forEach(btn => btn.addEventListener('click', () => { $('#modal-content').innerHTML = modalCopy[btn.dataset.modal]; $('#modal').showModal(); }));
$('.modal-close').addEventListener('click', () => $('#modal').close());
$('#modal').addEventListener('click', e => { if (e.target === $('#modal')) $('#modal').close(); });
$$('.category-row button').forEach(btn => btn.addEventListener('click', () => { $$('.category-row button').forEach(b => b.classList.remove('is-active')); btn.classList.add('is-active'); renderItems(btn.dataset.filter); }));

document.addEventListener('mousemove', e => { const dot = $('.cursor-dot'); dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; });
document.addEventListener('mouseover', e => $('.cursor-dot').classList.toggle('is-hovering', !!e.target.closest('button, a')));
setInterval(() => { const seconds = String(Math.floor(Date.now()/1000)%60).padStart(2,'0'); $('#clock').innerHTML = `1999.08.32&nbsp;&nbsp;04:13:${seconds}`; }, 1000);

const saved = localStorage.getItem('dream08-save');
if (saved) {
  try {
    const parsed = JSON.parse(saved); state = { ...state, ...parsed };
    $('#continue-btn').hidden = false;
    $('#coin-count').textContent = state.coins; $('#weight-count').textContent = state.weight;
  } catch (_) { localStorage.removeItem('dream08-save'); }
}
renderItems();
