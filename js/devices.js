// Literary devices: the "language use" questions of the Reading section ("ends with which of the following literary devices?").
// Two sets of eight devices, each named twice in two different lines, then ten short passages asked the way the test asks.
// Ticks work as for word roots (Roots._score) and are kept beside them under "dev:" ids, so they save and merge the same way.
// Every line lists the other devices someone could fairly argue for (no); those are never offered as wrong choices.
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const D = (id, name, mean, spot, lines) => ({ id: 'dev:' + id, k: id, name, mean, spot, lines: lines.map(([t, no, why]) => ({ t, no: no.split(' ').filter(Boolean), why })) });
  const COMMON = [
    D('si', 'simile', 'compares two things using like, as or than', 'Look for "like", "as", "as if" or "than".', [
      ['The news spread through the school like a fire through dry grass.', 'im hy', '"Like" compares the news to a fire.'],
      ['Her patience was as thin as tissue paper.', 'hy im', '"As thin as" compares patience to paper.'],
      ['He held the letter as if it were a sleeping bird.', 'im', '"As if" compares the letter to a bird.'],
      ['The old car was slower than a snail in winter.', 'hy im', '"Slower than" compares the car to a snail.']]),
    D('me', 'metaphor', 'says one thing is another, with no like or as', 'It is a comparison, but nothing says "like" or "as".', [
      ['The library was her harbour in every storm.', 'sy hy im', 'The library is called a harbour, with no "like".'],
      ['His words were knives, and each one found its mark.', 'hy im pe sy', 'The words are called knives, with no "like".'],
      ['“All the world’s a stage, and all the men and women merely players.” (Shakespeare)', 'hy ag al sy re', 'The world is called a stage, with no "like".'],
      ['Her memory was a locked drawer.', 'sy hy im', 'Her memory is called a drawer, with no "like".']]),
    D('pe', 'personification', 'gives human actions or feelings to something that is not human', 'Ask: could only a person do this?', [
      ['The wind whispered secrets to the tall grass.', 'on im al me', 'Only people whisper secrets.'],
      ['The old house groaned and pulled its shutters closed for the night.', 'on im me', 'The house acts like a tired person.'],
      ['Opportunity knocked, but found nobody at home.', 'on me al sy', 'Opportunity knocks on a door like a visitor.'],
      ['The stubborn jar refused to give up its lid.', 'me hy im', 'A jar cannot be stubborn or refuse.']]),
    D('hy', 'hyperbole', 'a huge exaggeration, not meant literally', 'Ask: is it impossible, and said for effect?', [
      ['I’ve told you a million times to shut the gate.', '', 'Nobody has said it a million times.'],
      ['This suitcase weighs a ton.', 'me', 'It is heavy, but not a ton.'],
      ['He was so hungry he could have eaten the table and the chairs.', 'im', 'Nobody could eat furniture.'],
      ['We waited an eternity for the bus.', 'me', 'The wait was long, not endless.']]),
    D('al', 'alliteration', 'nearby words start with the same sound', 'Listen to the first sounds, not the meaning.', [
      ['Peter Piper picked a peck of pickled peppers.', 'on re im', 'The words keep starting with p.'],
      ['The silent snow settled softly on the street.', 'on re im pe', 'The words keep starting with s.'],
      ['Big brown bears bounced beside the brook.', 're im on', 'The words keep starting with b.'],
      ['Dark December days drifted by.', 'im pe re me', 'The words keep starting with d.']]),
    D('on', 'onomatopoeia', 'a word that sounds like the noise it names', 'Say it aloud: buzz, hiss, bang.', [
      ['The bacon sizzled and popped in the pan.', 'im al pe', '"Sizzled" and "popped" sound like the noises.'],
      ['The bees buzzed and the gate clanged shut.', 'im al pe', '"Buzzed" and "clanged" sound like the noises.'],
      ['Splash! The bucket tipped into the pool.', 'im al pe', '"Splash" sounds like the noise.'],
      ['With a hiss and a thud, the train doors closed.', 'im al pe', '"Hiss" and "thud" sound like the noises.']]),
    D('ox', 'oxymoron', 'two opposite words side by side', 'Two or three words that fight each other: sweet sorrow.', [
      ['There was a deafening silence after she spoke.', 'pa hy im pe ir me', '"Deafening" and "silence" are opposites.'],
      ['“Parting is such sweet sorrow.” (Shakespeare)', 'pa al ir me', '"Sweet" and "sorrow" are opposites.'],
      ['It was an open secret that the coach was leaving.', 'pa ir', '"Open" and "secret" are opposites.'],
      ['It was a cruel kindness to tell him the truth.', 'pa ir', '"Cruel" and "kindness" are opposites.']]),
    D('im', 'imagery', 'details you can see, hear, smell, taste or feel', 'Plain description for the senses, with no comparison.', [
      ['Warm bread, sharp cheese and wood smoke filled the small kitchen.', 'sy hy al sd', 'You can smell and almost taste it.'],
      ['Cold mud squeezed between his toes, and the air smelled of rain.', 'pe on', 'You can feel the mud and smell the rain.'],
      ['Red and gold leaves lay over the wet black stones.', 'sy al', 'You can see the colours.'],
      ['The lemonade was icy and sour, and the glass dripped onto her wrist.', 'on sy', 'You can taste and feel it.']])
  ];
  const LESS = [
    D('ir', 'irony', 'the opposite of what you would expect, or of what is said', 'Ask: is there a twist?', [
      ['The fire station burned down while the crew were teaching fire safety.', 'pa al re im', 'It is the last building you would expect to burn.'],
      ['“What lovely weather,” she said, as the storm tore off the roof.', 'un pe im hy', 'She says the opposite of what is true.'],
      ['The swimming champion was afraid of the bath.', 'pa hy', 'It is the opposite of what you would expect.'],
      ['He posted a long complaint online about how useless the internet is.', 'pa hy', 'He needed the thing he calls useless.']]),
    D('sy', 'symbolism', 'an object stands for a bigger idea', 'Ask: does this thing mean more than itself?', [
      ['When the war ended, she set a white dove free from the window.', 'im au sd ag me', 'The dove stands for peace.'],
      ['He left his crown on the rock and walked away from power.', 'sd im me ag', 'The crown stands for power.'],
      ['Every spring the family planted one tree, their sign that life goes on.', 'me im ag re', 'The tree stands for life going on.'],
      ['The broken clock in her room had not moved since the day he left.', 'pe im me ag ir', 'The clock stands for being stuck in the past.']]),
    D('au', 'allusion', 'a passing mention of a famous story, person or event', 'A name from myth, the Bible, history or a book.', [
      ['He met his Waterloo in the final exam.', 'me hy sy sd', 'Waterloo is the battle Napoleon lost.'],
      ['Everything she sells turns to gold: she has the Midas touch.', 'me hy im sy', 'Midas is the Greek king whose touch made gold.'],
      ['Don’t open that folder; it is a Pandora’s box.', 'me hy sy', 'Pandora opened a box of troubles in Greek myth.'],
      ['Lifting that bookcase was a job for Hercules.', 'hy me', 'Hercules is the strong hero of myth.']]),
    D('un', 'understatement', 'makes something big sound small', 'The opposite of hyperbole.', [
      ['The hurricane made things a little breezy.', 'ir me im', 'A hurricane is far more than breezy.'],
      ['“It’s just a scratch,” he said, holding up his broken arm.', 'ir me im', 'A broken arm is far more than a scratch.'],
      ['Winning three gold medals, she said, was “not a bad week”.', 'ir', 'It was an amazing week.'],
      ['The Sahara can get a bit warm in summer.', 'ir im', 'It is one of the hottest places on Earth.']]),
    D('re', 'repetition', 'the same word or phrase again and again, for force', 'Whole words repeat. In alliteration only the first sound does.', [
      ['“Alone, alone, all, all alone, alone on a wide wide sea!” (Coleridge)', 'al im hy', '"Alone" comes back again and again.'],
      ['Never did he write. Never did he call. Never did he come back.', 'al hy', '"Never did he" comes back three times.'],
      ['They wanted bread. They wanted work. They wanted hope.', 'al sy sd', '"They wanted" comes back three times.'],
      ['Rain on the roof, rain on the road, rain in my shoes.', 'al im', '"Rain" comes back three times.']]),
    D('pa', 'paradox', 'sounds impossible, but is true when you think', 'A whole statement. An oxymoron is only two or three words.', [
      ['The more you learn, the more you see how little you know.', 'ir ox re', 'It sounds backwards, but it is true.'],
      ['You must sometimes be cruel to be kind.', 'ir ox', 'It sounds impossible, but it can be true.'],
      ['The only constant is change.', 'ir ox al me', 'Change is the one thing that never stops.'],
      ['To save the village, they had to leave it.', 'ir ox', 'It sounds impossible, but it can be true.']]),
    D('ag', 'allegory', 'a whole story that stands for something else', 'The entire story has a second meaning, not one line.', [
      ['A story of farm animals who drive out their farmer, where each animal stands for a group in a real revolution', 'sy me pe au ir', 'The whole story stands for a revolution.'],
      ['A tale of a traveller who meets people called Greed, Faith and Hope on the road to a better life', 'sy me pe au', 'The whole journey stands for living a good life.'],
      ['A story in which a sea voyage stands, from start to finish, for a person’s whole life', 'sy me', 'The whole voyage stands for a life.'],
      ['A fable about a kingdom of bees that is really, throughout, about how to rule a country', 'sy me pe', 'The whole fable stands for government.']]),
    D('sd', 'synecdoche', 'a part of something stands for the whole', 'Say sin-EK-duh-kee. "Hands" means sailors.', [
      ['All hands on deck!', 'me hy sy', '"Hands" means the whole sailors.'],
      ['She bought a new set of wheels.', 'me sy', '"Wheels" means the whole car.'],
      ['There are two hundred head of cattle on the ranch.', 'me sy hy', '"Head" means the whole animals.'],
      ['The farmer hired six strong backs for the harvest.', 'me sy hy im', '"Backs" means the whole workers.']])
  ];
  const ALL = COMMON.concat(LESS), NAME = {}; ALL.forEach(d => { NAME[d.k] = d.name; });
  const P = (n, text, ask, ans, others, why) => ({ id: 'dev:p' + n, pass: 1, t: text, ask, ans, ch: [ans, ...others.split(' ')], why });
  const PASSAGES = [
    P(1, 'All morning the harbour lay quiet. Then the ferry rounded the point, and the gulls rose from the pier all at once. They circled twice and scattered over the water like torn paper.', 'The last sentence of the passage ends with which literary device?', 'si', 'pe hy ox au', '"Like torn paper" compares the gulls to paper.'),
    P(2, 'The climbers had planned for wind and for snow. They had not planned for the mountain’s temper. It shrugged them off its shoulders twice, and on the third day it smiled and let them pass.', 'The author describes the mountain using', 'pe', 'si on al ox', 'The mountain shrugs and smiles like a person.'),
    P(3, 'Grandfather rarely spoke of the war. When I asked, he would look at the window and say it was late. His past was a house with the lights off, and I learned not to knock.', 'The phrase “a house with the lights off” is an example of', 'me', 'hy al on un', 'His past is called a house, with no "like" or "as".'),
    P(4, 'The judges left the stage, and nobody clapped. Nobody moved. For a full minute a loud silence filled the hall.', 'The phrase “a loud silence” is an example of', 'ox', 'si au on al', '"Loud" and "silence" are opposites side by side.'),
    P(5, 'The workshop started before the town did. By six the stove was lit and the tools were out. Then it began: clang, hiss, clang, hiss, until noon.', 'The words “clang” and “hiss” are examples of', 'on', 'me ir hy au', 'Both words sound like the noises they name.'),
    P(6, 'My aunt distrusted the sea and everything in it. She would stand well back, holding her hat, while we ran ahead. “Wild, wicked, wandering water,” she called it.', 'The aunt’s description of the sea makes use of', 'al', 'on si un pa', 'All four words start with w.'),
    P(7, 'Mr Bell’s speeches were famous in our town. He began with the weather and ended with the Romans. By the time he sat down, the babies in the front row had grown beards.', 'The last sentence of the passage is an example of', 'hy', 'si ox on pe', 'It is a wild exaggeration of how long he spoke.'),
    P(8, 'The boat had lost its mast, its sail and most of its floor. Water stood above our knees. The captain looked about him and remarked that we might be a little late for dinner.', 'The captain’s remark is an example of', 'un', 'si pe al on', 'The boat is sinking, and he makes it sound small.'),
    P(9, 'For thirty years Mrs Dale had written the town’s guide to never getting lost. She drew each map herself. On the day she retired, she could not find the way to her own party.', 'The end of the passage is an example of', 'ir', 'si pe on al', 'The expert on not getting lost gets lost.'),
    P(10, 'Nobody in the village would lend Tom a ladder. He borrowed things and forgot them, or broke them and blamed the wind. His mother sighed that he was the Achilles’ heel of an honest family.', 'The phrase “Achilles’ heel” is an example of', 'au', 'si on al un', 'Achilles is the hero of Greek myth whose one weak spot was his heel.')
  ];
  const SETS = [{ key: 'common', name: 'The common eight', items: COMMON }, { key: 'less', name: 'Eight more', items: LESS }, { key: 'pass', name: 'In a passage', items: PASSAGES }];

  const host = root => root.isConnected ? root : document.querySelector('[data-page]') || root;
  const rec = id => ((Store.state.verbal || {}).roots || {})[id] || { lvl: 0 };
  const nextUp = () => SETS.find(s => Roots._status(s).cls === 'due') || SETS.find(s => !Roots._status(s).mastered) || SETS[0];

  function page(root) {
    root = host(root);
    root.innerHTML = `<div class="plain"><div class="wrap pt">
      <h1>Vocabulary</h1>${Verbal.tabs('devices')}${Pages.saveBar()}
      <p class="lead-in">The Reading section can ask which literary device a line uses. Start with the common eight.</p>
      <div class="pt-grid">${SETS.map(s => { const t = Roots._status(s), n = s.items.length, what = s.key === 'pass' ? 'passages' : 'devices', lab = t.cls === 'new' ? `${n} ${what}` : t.cls === 'learn' ? `${t.one} of ${n} ${what}` : t.label;
        return `<button class="pt-tile ${t.cls}" data-go="${s.key}">${Patterns._ring(t.pct, t.cls)}<span class="pt-name">${s.name}</span><span class="pt-lab">${t.cls === 'done' || t.cls === 'gold' ? '✓ ' : ''}${lab}</span></button>`; }).join('')}</div>
    </div></div>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => open(SETS.find(s => s.key === b.dataset.go), root));
  }
  const open = (s, root) => s.key === 'pass' ? session(s, root) : intro(s, root);

  function intro(s, root) {
    const V = window.Vocab, el = V.shell('test', s.name), body = el.querySelector('[data-body]'), unseen = s.items.some(p => !rec(p.id).seen);
    el.querySelector('[data-prog]').style.width = Roots._status(s).pct + '%';
    body.innerHTML = `<div class="pt-card"><div class="pt-card-name">${s.name}</div>
      <ul class="vb-list${unseen ? '' : ' hid'}" data-list>${s.items.map(p => { const r = rec(p.id); return `<li class="l${r.lvl}"><span class="ticks">${r.lvl >= 1 ? '✓' : '○'}${r.lvl >= 2 ? '✓' : '○'}</span><b>${p.name}</b><span><em>${p.mean}</em><small class="vb-root">${esc(p.spot)}</small></span></li>`; }).join('')}</ul>
      ${unseen ? '' : '<button class="linkbtn" data-show>Show the meanings</button>'}
      <div class="vx-row"><button class="vx-btn know" data-start>${unseen ? 'Ask me' : 'Start'}</button></div></div>`;
    const sh = body.querySelector('[data-show]'); if (sh) sh.onclick = () => { body.querySelector('[data-list]').classList.remove('hid'); sh.remove(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter') { e.preventDefault(); go(); } };
    const close = () => V.closeShell(el, key, () => page(root));
    function go() { document.removeEventListener('keydown', key); el.remove(); document.documentElement.classList.remove('vx-open'); session(s, root); }
    el.querySelector('[data-close]').onclick = close; body.querySelector('[data-start]').onclick = go;
    document.addEventListener('keydown', key);
  }

  // One question on a line: the right device and four others nobody could argue for, the common ones first.
  function ask(d, line) {
    const ok = x => x.k !== d.k && !line.no.includes(x.k), c = shuffle(COMMON.filter(ok)), l = shuffle(LESS.filter(ok));
    const wrong = (LESS.includes(d) ? l.slice(0, 2).concat(c) : c.concat(l)).slice(0, 4);
    return { t: line.t, ask: 'Which literary device is this?', ans: d.k, why: line.why, ch: shuffle([d.k, ...wrong.map(x => x.k)]) };
  }

  function session(s, root) {
    const V = window.Vocab, Tone = V.Tone, el = V.shell('test', s.name), body = el.querySelector('[data-body]'), sheet = el.querySelector('[data-sheet]'), need = s.key === 'pass' ? 1 : 2;
    const items = shuffle(s.items.map(p => ({ p, i: 0, misses: 0, lines: p.pass ? null : shuffle(p.lines.slice()) }))), queue = items.slice();
    let cur = null, q = null, streak = 0, best = 0, locked = false;
    const prog = () => { el.querySelector('[data-prog]').style.width = items.reduce((a, it) => a + it.i, 0) / (items.length * need) * 100 + '%'; };
    function render() {
      prog(); sheet.hidden = true; locked = false;
      if (!queue.length) return finish();
      cur = queue.shift();
      q = cur.p.pass ? { t: cur.p.t, ask: cur.p.ask, ans: cur.p.ans, why: cur.p.why, ch: shuffle(cur.p.ch.slice()) } : ask(cur.p, cur.lines[(cur.i + cur.misses) % cur.lines.length]);
      body.innerHTML = `<div class="pt-q"><div class="q-kind"><span>${esc(q.ask)}</span><span class="pt-meta">${items.filter(it => it.i < need).length} to go</span></div>
        <div class="q-prompt vb-stem small" style="letter-spacing:0;line-height:1.45;font-size:${cur.p.pass ? 20 : 26}px;margin-bottom:22px">${esc(q.t)}</div>
        <div class="q-opts pt-opts">${q.ch.map((c, k) => `<button class="q-opt" data-opt="${c}"><kbd>${k + 1}</kbd><span>${NAME[c]}</span></button>`).join('')}</div></div>`;
      body.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pick(b));
      body.classList.remove('q-in'); void body.offsetWidth; body.classList.add('q-in');
    }
    function pick(b) {
      if (locked) return; locked = true;
      const ok = b.dataset.opt === q.ans, d = ALL.find(x => x.k === q.ans), his = ALL.find(x => x.k === b.dataset.opt);
      body.querySelectorAll('[data-opt]').forEach(x => { if (x.dataset.opt === q.ans) { x.classList.add('good'); x.querySelector('kbd').textContent = '✓'; } });
      if (ok) { cur.i++; streak++; best = Math.max(best, streak); V.setStreak(el, streak); Tone.right(); if (cur.i < need) queue.splice(Math.min(queue.length, 4), 0, cur); else Roots._score(cur.p.id, !cur.misses); }
      else { b.classList.add('bad'); b.querySelector('kbd').textContent = '✕'; cur.misses++; streak = 0; V.setStreak(el, 0); Tone.wrong(); queue.splice(Math.min(queue.length, 3), 0, cur); }
      sheet.className = 'vx-sheet ' + (ok ? 'good' : 'bad');
      sheet.innerHTML = `<div class="vx-sheet-in"><div><b>${ok ? 'Right' : 'Not quite'}</b><p><b>${d.name}</b>: ${d.mean}<span class="vx-root">${esc(q.why)}</span>${ok ? '' : `<span class="vx-root">${his.name}: ${his.mean}</span>`}</p></div><button class="vx-btn ${ok ? 'know' : 'miss'}" data-cont>Continue</button></div>`;
      sheet.hidden = false; sheet.querySelector('[data-cont]').onclick = render; prog();
      setTimeout(() => { const c = sheet.querySelector('[data-cont]'); if (c) c.focus(); }, 30);
    }
    function finish() {
      cur = null; Tone.done(); V.confetti(el);
      const clean = items.filter(it => !it.misses).length, nx = nextUp(), tough = [...new Set(items.filter(it => it.misses).map(it => it.p.pass ? NAME[it.p.ans] : it.p.name))];
      body.innerHTML = `<div class="vx-end"><div class="vx-big">All done</div>
        <div class="vx-stats"><div><b>${clean} of ${items.length}</b>right first time</div><div><b>${best}</b>best streak</div></div>
        ${tough.length ? `<p class="vx-tough">Worth another look: ${tough.join(', ')}</p>` : '<p>No misses at all.</p>'}
        <div class="vx-row"><button class="vx-btn know" data-next>${nx !== s ? 'Next: ' + nx.name : 'Try again'}</button><button class="vx-btn" data-close2>All sets</button></div></div>`;
      body.querySelector('[data-next]').onclick = () => V.closeShell(el, key, () => { page(root); open(nx, host(root)); });
      body.querySelector('[data-close2]').onclick = close;
    }
    const key = e => {
      if (e.key === 'Escape') return close();
      if (!sheet.hidden && e.key === 'Enter') { e.preventDefault(); render(); return; }
      if (locked || !cur) return;
      const b = /^[1-5]$/.test(e.key) && body.querySelectorAll('[data-opt]')[+e.key - 1]; if (b) pick(b);
    };
    function close() { V.closeShell(el, key, () => page(root)); }
    el.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', key);
    render();
  }

  window.Devices = { page, _sets: SETS, _ask: ask, _all: ALL, _name: NAME };
})();
