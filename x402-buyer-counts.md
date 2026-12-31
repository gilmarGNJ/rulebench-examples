# Can you count x402 buyers from transfer logs?

I checked 26,792 incoming USDC transfer events at 64 payment addresses on Base over one day. **34 transfers above 1 USDC matched a listed price at the right address. After two further checks, four still matched.** Those four came from two senders. All four could map to more than one route.

The distinction matters when deciding what to build. A credit purchase can cover hundreds of calls. An integration test can leave the same receipt as a recurring order. In our own [three paid test calls](./base-reconciliation.md#which-payment-records-also-show-delivery), funds arrived for all three and the archive held separate machine-readable delivery evidence for two.

## How the count changed

The 24-hour window started at 13:00 UTC on 30 December 2026. Read each column down. The price thresholds overlap.

| Incoming events retained | Over 0.10 USDC | Over 1 USDC | Over 5 USDC |
|---|---:|---:|---:|
| Same receiving address and exact listed amount, after screening | 121 | 34 | 3 |
| Remove pairs with transfers in both directions and payers on a fixed cadence | 118 | 31 | 0 |
| Also remove the largest remaining payer at each address | 73 | 4 | 0 |
| Of those, only one listed route at that address and price | 60 | 0 | 0 |

For one pair, three incoming transfers above 5 USDC lined up with catalog prices and the recorded seconds of activity. The recipient also sent funds to that payer. A refund, a test or a business arrangement could explain this. The public records leave the reason open.

Removing the largest payer is a stress test. It can remove the best customer a service has. A zero in the last row means the sample cannot isolate a particular route at that price. It says nothing about whether a particular vendor delivered an order.

## What to count separately

| Question | Stronger evidence |
|---|---|
| Did money arrive? | A confirmed transfer matched to an order, including its event index |
| Did the caller get the result? | A separate application outcome linked to that order |
| Is the demand commercial? | A paid order with a documented origin, separate from a funded test |
| Did a customer return? | A new paid order from that customer on another day, excluding retries |

[See the example delivery report](./receipt-review.json) · [Discuss a six-case integration review](./base-reconciliation.md#a-pilot-for-an-x402-integration)

## Scope and sources

We selected data, infrastructure and agent services for this study. Results apply only to the sample. One seller may have several addresses. One wallet can represent many users. The listed price can change after a purchase. We report aggregates only.

- [Base event logs](https://docs.base.org/base-chain/api-reference/ethereum-json-rpc-api/eth_getLogs), blocks 77,226,122 through 77,658,121 inclusive. We used the [USDC contract listed by Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses) and compared amounts in integer millionths.
- [Coinbase service discovery](https://docs.cdp.coinbase.com/x402/buyer/discover-services) and the [public catalog](https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources?limit=100), read shortly after the window closed. Only unambiguous fixed Base USDC amounts were eligible. Multiple routes can list the same price.
- The initial screen removed zero amounts, other sampled merchant addresses, senders reaching at least ten addresses in the sample and known broad-coverage wallets from [Mare Liberum](https://mareliberum.dev/earn/buyers). Classification data adapted by RuleBench Studio under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- The cadence check looks for at least 12 equal amounts from one sender, a median gap of at least 150 blocks and 80% of gaps within ten blocks or 1% of the median, whichever is larger. It removed no additional value in this 24-hour window. Less regular automated activity may remain.

RuleBench Studio · 31 December 2026
