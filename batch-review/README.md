# When one order arrives twice

Imagine a shop sends a line for one blue book and retries with the same event ID. The second message says **two** books. If a node forwards the first row as soon as it arrives, discovering the conflict on the next row is too late. [The JavaScript example](review.js) groups all rows in a single input batch before deciding.

| Input | Change from the first line | Decision |
|---|---|---|
| 1 | North shop, E-7, one blue book | Candidate |
| 2 | Same | Skip |
| 3 | Event E-8 | Hold |
| 4 | Event E-8, two books | Hold |
| 5 | West shop, E-7 | Candidate |
| 6 | Missing event ID | Hold |
| 7 | E-9 with the amount sent as text | Hold |

The key is the pair of shop and event IDs. Each ID must identify an immutable order-line revision at that shop. A changed order needs a new revision ID. Compare SKU, integer quantity, line total in minor units and uppercase three-letter currency. Extend the comparison if any other field can change fulfilment. Amounts are assumed to be normalized upstream.

To reproduce the checks, run `node test.cjs` with Node.js 22 from this directory. The test uses a stub of [the n8n input API](https://docs.n8n.io/code/builtin/current-node-input/) on eight synthetic batches, including 100 copies in a single call. It does not test a live n8n instance.

For a sandbox check, use a JavaScript [Code node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/) in **Run Once for All Items** mode. Give it items whose JSON follows the example in [test.cjs](test.cjs). Paste only the contents of `review.js`. Inspect the output without connecting any downstream sender. Each result references the original input by index.

**Scope.** This only detects conflicts within one batch. Separate webhook executions need durable state and a unique reservation before any side effect. A candidate is ready for that next check. It is not a payment or delivery confirmation.
