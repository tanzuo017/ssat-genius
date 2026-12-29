// Checks the literary devices drill. Run: node tests/devices-check.js
const fs = require('fs'), path = require('path'), vm = require('vm'), box = { Math, console }; box.window = box; vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/devices.js'), 'utf8'), box);
const D = box.Devices, keys = new Set(D._all.map(d => d.k)); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
ok(keys.size === 16 && new Set(D._all.map(d => d.name)).size === 16, '16 different devices');
const seen = new Set();
D._all.forEach(d => { ok(d.lines.length === 4 && d.mean && d.spot, d.name); d.lines.forEach(l => {
  ok(!seen.has(l.t), 'repeated line'); seen.add(l.t); ok(l.why, 'no reason: ' + l.t); ok(l.no.every(k => keys.has(k) && k !== d.k), 'bad code: ' + l.t);
  for (let i = 0; i < 100; i++) { const q = D._ask(d, l); ok(q.ch.length === 5 && new Set(q.ch).size === 5 && q.ch.filter(c => c === d.k).length === 1 && !q.ch.some(c => l.no.includes(c)), 'choices: ' + l.t); }
  ok(/\b(like|than|as (if|thin))\b/.test(l.t) === (d.k === 'si'), 'only similes say like, as or than: ' + l.t); }); });
const P = D._sets[2].items; ok(P.length === 10 && new Set(P.map(p => p.ans)).size === 10, 'ten passages, ten devices');
P.forEach(p => ok(p.ch.length === 5 && new Set(p.ch).size === 5 && p.ch.every(c => keys.has(c)) && p.why, p.id));
ok(new Set(D._sets.flatMap(s => s.items.map(i => i.id))).size === 26, 'ids are unique');
console.log(`${n - bad} of ${n} device checks good`); if (bad) process.exit(1);
