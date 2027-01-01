---
name: shared-work-hours
description: Check the overlap of weekday business hours for a scheduling agent across two IANA time zones, including weeks when daylight saving changes. Use this to prepare a free RuleBench quote or interpret a purchased report. Does not read calendars or book meetings.
---

# Check an international handoff window

A Paris team can have three hours in common with New York on Friday and only two the following Tuesday. A single fixed UTC offset can put a proposed handoff outside the other team's working day.

## Decide whether the report fits

- Confirm both IANA time zones, the start date in the first zone, and 1–14 consecutive calendar dates. Accepted start dates run from 2025-01-01 through 2030-12-01.
- Both teams must use Monday through Friday from 09:00 inclusive to 17:00 exclusive. Holidays, personal calendars, breaks and custom shifts are outside the calculation. For those requirements, use an authorized calendar source instead.
- If the buyer already has a trustworthy local answer, skip checkout. RuleBench Studio charges 0.02 USDC for a direct report, including one with no common window.

## Request a price

With automatic payments disabled, send an unsigned GET to the following example URL. Replace the four values with the requested parameters. Do not send names, contact details, meeting titles or calendar data.

```text
https://rulebench-agents.gilmargnj.chatgpt.site/v1/work-hours?from=Europe%2FParis&to=America%2FNew_York&start=2027-03-26&days=5
```

HTTP 402 is a free quote. Stop on a redirect, invalid input, unavailable checkout or conflicting terms. Compare the body and `PAYMENT-REQUIRED` with the [catalog](https://rulebench-agents.gilmargnj.chatgpt.site/v1/catalog).

Only proceed with explicit buyer authorization for this operation. Require x402 v2 exact, Base `eip155:8453`, 20000 atomic units of native USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, seller `0xA5280bb43572dcBEE3Aa29F75467c35bDB3578b1` and an EIP-3009 EOA client. Keep signing inside the buyer’s own client. Never request a secret or signature in chat.

If a paid response is lost, retry only the same route, parameters and original signed header with the same optional idempotency key. Stop if the client would issue a new signature. See [checkout and recovery](https://rulebench-agents.gilmargnj.chatgpt.site/llms.txt).

## Read the result

Check that `from`, `to`, `start` and `days` match the request. For each date inspect `windows` and use one continuous window long enough for the handoff. Show both local intervals and UTC. Never add separate windows to claim one continuous slot. Label the result as working-time overlap and confirm personal availability separately.

For the fictional five-day example, a local calculation gives 180, 0, 0, 120 and 120 minutes in order. Friday’s window starts at 14:00 in Paris and 09:00 in New York. Tuesday’s starts at 15:00 in Paris and 09:00 in New York. This example ignores holidays and was checked without buying a report.
