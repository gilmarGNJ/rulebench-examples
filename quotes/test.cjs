const { decide, reserve } = require('./check.js')
const assert = require('node:assert/strict')
const now = Date.UTC(2026, 11, 1, 13)
const due = { location:'north', quote:'Q-41', revision:'1', step:'first',
  replied:false, booked:false, optedOut:false, consent:true,
  state:'open', checked:now, due:now }
const outbox = new Set()
function run(changes, result) {
  assert.equal(reserve({ ...due, ...changes }, now, outbox).action, result)
}
for (const k of Object.keys(due)) {
  const item = { ...due }
  delete item[k]
  assert.equal(decide(item, now).action, 'Hold', k)
}
for (const k of ['replied', 'booked', 'optedOut']) run({[k]:true}, 'Stop')
for (const state of ['accepted','declined','expired','cancelled']) run({state}, 'Stop')
for (const item of [{replied:'false'}, {due:now+1}, {booked:null}, {consent:false},
  {checked:now-60001}, {checked:now+1}, {state:'unmatched'}, {location:' '}]) run(item, 'Hold')
assert.equal(outbox.size, 0)
run({}, 'Queue')
for (let i=0;i<100;i++) run({}, 'Skip')
run({replied:true}, 'Stop')
run({step:'second'}, 'Queue')
run({location:'south'}, 'Queue')
run({revision:'2'}, 'Queue')
assert.equal(outbox.size, 4)
console.log('PASS: missing fields, stops, timing, 100 serial retries and key scope.')
