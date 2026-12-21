// Pure decision rule. No I/O. Use normalized, authoritative values from the same
// quote revision. Times are integer UTC milliseconds, not a customer's local text.
function decide(x, now) {
  const hold = reason => ({ action: 'Hold', reason })
  const stop = reason => ({ action: 'Stop', reason })
  if (!x || ![x.location, x.quote, x.revision, x.step].every(
    v => typeof v === 'string' && v.trim() === v && v.length > 0
  )) return hold('Missing reference')
  if (x.optedOut === true) return stop('Opted out')
  if (x.replied === true) return stop('Customer replied')
  if (x.booked === true) return stop('Visit booked')
  if (['accepted', 'declined', 'expired', 'cancelled'].includes(x.state))
    return stop('Quote ' + x.state)
  if (x.optedOut !== false || x.consent !== true) return hold('Permission missing')
  if (x.replied !== false || x.booked !== false || x.state !== 'open')
    return hold('Status unknown')
  if (![now, x.due, x.checked].every(v => Number.isSafeInteger(v) && v > 0))
    return hold('Time unknown')
  if (now < x.checked || now - x.checked > 60000) return hold('Refresh status')
  if (now < x.due) return hold('Not due yet')
  return {
    action: 'Eligible',
    reason: 'Open and due',
    key: JSON.stringify([x.location, x.quote, x.revision, x.step])
  }
}

// Single-process dry run only. A deployment needs a persistent unique key and
// a final status check before dispatch. A reservation is not a delivery receipt.
function reserve(x, now, reservations) {
  const d = decide(x, now)
  if (d.action !== 'Eligible') return d
  if (reservations.has(d.key)) return { action: 'Skip', reason: 'Already reserved' }
  reservations.add(d.key)
  return { action: 'Queue', reason: d.reason }
}
if (typeof module !== 'undefined') module.exports = { decide, reserve }
