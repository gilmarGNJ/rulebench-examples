// Test only the checked-in body, with a stub for the documented n8n input.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const run = new Function('$input', readFileSync(join(__dirname, 'review.js'), 'utf8'));
const base = { shopId:'north', eventId:'E-7', sku:'BLUE', quantity:1, lineMinor:500, currency:'EUR' };
function check(changes, expected) {
  const records = changes.map(change=>({json:{...base,...change}}));
  const copy = JSON.stringify(records);
  const out = run({all:()=>records});
  assert.equal(JSON.stringify(records),copy);
  assert.deepEqual(out.map(r=>r.json.decision),expected);
  assert.deepEqual(out.map(r=>r.pairedItem.item),changes.map((_,i)=>i));
  return out;
}
const verdicts = check([{}, {}, {eventId:'E-8'}, {eventId:'E-8',quantity:2},
  {shopId:'west'}, {eventId:null}, {eventId:'E-9',lineMinor:'500'}],
  ['candidate','skip','hold','hold','candidate','hold','hold']);
check([{}, {currency:'USD'}], ['hold','hold']);
check([{lineMinor:0}, {lineMinor:0}], ['candidate','skip']);
check([{quantity:0}, {}], ['hold','hold']);
check([{sku:'other'}, {}], ['hold','hold']);
check([{eventId:'2:3',shopId:'1'},{eventId:'3',shopId:'1:2'}], ['candidate','candidate']);
check([],[]);
const bulk = check(Array.from({length:100},()=>({})), ['candidate',...Array(99).fill('skip')]);
assert.equal(bulk.length,100);
console.log(verdicts.map(v=>v.json.decision).join(' '));
console.log('8 batches passed');
