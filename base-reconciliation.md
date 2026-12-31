# Three settled API requests and zero organic sales

**RuleBench Studio • 29 December 2026**  
An x402 payment reconciliation sample from our own time-zone API on Base.

Three testing services each paid 0.01 USDC after we asked them to test our endpoint. All three transfers reached the advertised address. None is evidence of a customer finding the service independently.

| Test service | UTC | Transaction by block | Log index | Expected µUSDC | Matched µUSDC |
|---|---|---:|---:|---:|---:|
| Settled | 19:18:21 | [76907628](https://basescan.org/tx/0xd4e67bfee1f17a8e571f3ecd1f729cfdf7e28437074a5381859c09a72528690c) | 11 | 10,000 | 10,000 |
| BotsRated | 19:36:28 | [76913065](https://basescan.org/tx/0x0d34f17d41eac80f4f069b966f5005743e54995a2a3f5dcffa5ec42e3eae0b71) | 10 | 10,000 | 10,000 |
| CORTX | 21:25:16 | [76945705](https://basescan.org/tx/0x8cca69fbc10439abe1c5baf04e9ecc67c9d10edc5d515f593e6af2b8a73e9779) | 33 | 10,000 | 10,000 |

## Findings

- Three unique orders, three successful transactions and three distinct USDC senders. The log indices above are decimal, block-wide indices.
- 30,000 micro-USDC expected and matched, equivalent to **0.030000 USDC**. No duplicate event, missing receipt or amount discrepancy in this set.
- Both mainnet.base.org and base-rpc.publicnode.com reported finalized block 76,958,573 at the check. Each source returned the same canonical block hashes as the receipts for all three transfers.

## What this proves

The sample covers incoming native USDC on Base (chain 8453). Each order was checked against a specific transaction, token, destination, amount and log entry. The test service names come from our submission records. The chain itself does not identify a paying organization.

This is a three-order comparison. A complete treasury window would need a separate start and end block and checks for transfers missing from the order list. A payment log alone cannot prove delivery quality, profit or a recurring customer.

## Which payment records also show delivery?

On 31 December I checked the archived test results against the three payments above. Two test reports, covering 0.02 USDC, recorded a valid response. For the other 0.01 USDC I had a successful payment and a note that the test passed. The archive lacked a separate machine-readable delivery report for that order. That gap does not establish a failed delivery.

A team operating a paid API faces a more expensive version of this problem when a long job finishes and the caller times out. A receipt can tell you the money moved. It cannot tell you whether the result is still available or whether the buyer got a usable answer.

[Inspect a fictional three-row report](./receipt-review.json). The example keeps confirmed payments separate from reported client outcomes. It contains no customer payloads and asks for no wallet connection.

### When a receipt appears twice

I ran these three records through the batch checker using two reported acceptances and one unknown outcome. It matched 0.03 USDC once, linked 0.02 to reported acceptances and left 0.01 for review. Then I added a fourth **fictional** order pointing to the first transfer. The matched total stayed at 0.03. The amount flagged for review rose to 0.02 because two orders claimed the same transfer. No new money moved.

[Reconcile two to six payment records](https://rulebench-agents.gilmargnj.chatgpt.site/buy#reconcile) for one recipient at 0.20 USDC per report, or [check a single transfer](https://rulebench-agents.gilmargnj.chatgpt.site/buy#receipt) for 0.04 USDC. Quotes are free. The batch compares public transfers and the outcomes your application supplies. It cannot verify delivery on its own. Use temporary row numbers and leave out customer data.

### A pilot for an x402 integration

For **€95 before tax**, I’ll compare one integration run against six tailored fictional cases. You receive a short report covering payment status, retained results, evidence gaps and possible duplicate charges. The review requires no live purchase. Scope, invoicing and prepayment must be confirmed before work begins.

[Ask RuleBench Studio about a receipt review](https://gilmargnj.github.io/rulebench-examples/studio/en/#contact). Mention the kind of operation you sell and what a failed delivery costs to repeat. Please leave out customer records, request logs, payment headers and wallet details.

[Separate example of a synthetic supplier check for procurement agents](https://rulebench-agents.gilmargnj.chatgpt.site/)
