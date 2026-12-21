// Paste as JavaScript into an n8n Code node, Run Once for All Items.
// Decision only. One event ID represents one immutable order-line revision.
// The input contract is intentionally narrow. No customer fields are returned.
const rows = $input.all();
const groups = new Map();
const out = rows.map((row, i) => {
  const x = row.json;
  const verdict = { decision: 'hold', reason: 'missing identity' };
  const id = v => typeof v === 'string' && v.length > 0 && v.trim() === v && v.length <= 120;
  if (x && [x.shopId, x.eventId].every(id)) {
    const key = JSON.stringify([x.shopId, x.eventId]);
    if (!groups.has(key)) groups.set(key, {prints: new Set(), indices: [], invalid: false});
    const group = groups.get(key);
    group.indices.push(i);
    const valid = id(x.sku) && Number.isSafeInteger(x.quantity) && x.quantity > 0 &&
      Number.isSafeInteger(x.lineMinor) && x.lineMinor >= 0 &&
      typeof x.currency === 'string' && /^[A-Z]{3}$/.test(x.currency);
    if (!valid) group.invalid = true;
    else group.prints.add(JSON.stringify([x.sku, x.quantity, x.lineMinor, x.currency]));
    verdict.key = key;
  }
  return {json:verdict, pairedItem:{item:i}};
});
for (const group of groups.values()) {
  const hold = group.invalid || group.prints.size !== 1;
  group.indices.forEach((i, j) => {
    const v = out[i].json;
    if (hold) v.reason = group.invalid ? 'invalid line in group' : 'different lines for one event';
    else {
      v.decision = j === 0 ? 'candidate' : 'skip';
      v.reason = j === 0 ? 'one consistent line' : 'repeated in batch';
    }
  });
}
return out;
