# RuleBench examples

Small, independent engineering samples built with AI assistance. The demos use synthetic inputs and work without an account. The research notes use public data and our own test receipts. No client work is included.

If a demo helped you ship a fix or teach a class, you can [pay what you like for the examples via PayPal](https://paypal.me/gilmarnog). The examples remain free to try. This is optional support for RuleBench Studio’s work and does not order custom work or unlock the agency editor.

## Agent APIs you can buy now

[Get a free quote](https://rulebench-agents.gilmargnj.chatgpt.site/buy) · [Prices and example inputs](https://rulebench-agents.gilmargnj.chatgpt.site/v1/catalog) · [Checkout availability](https://rulebench-agents.gilmargnj.chatgpt.site/v1/availability)

| What the agent needs | Price per result on Base |
|---|---:|
| [Check one French NAF 2025 successor code before updating a supplier](https://rulebench-agents.gilmargnj.chatgpt.site/buy#naf) | 0.04 USDC |
| [Check up to five proposed code changes in a batch](https://rulebench-agents.gilmargnj.chatgpt.site/buy#batch) | 0.15 USDC |
| [Review up to 25 French NAF → NACE 2.1 pairs before a CRM import](https://rulebench-agents.gilmargnj.chatgpt.site/buy#nace) | 0.50 USDC |
| [Match one finalized USDC transfer to a recipient and amount](https://rulebench-agents.gilmargnj.chatgpt.site/buy#receipt) | 0.04 USDC |
| [Find overlapping weekday hours across two time zones, including DST](https://rulebench-agents.gilmargnj.chatgpt.site/buy#hours) | 0.02 USDC |
| [Reconcile 2–6 payment records against orders and reported delivery](https://rulebench-agents.gilmargnj.chatgpt.site/buy#reconcile) | 0.20 USDC |
| [Select a shipping carton and rate for up to three items](https://rulebench-agents.gilmargnj.chatgpt.site/buy#carton) | 0.05 USDC |
| [Compare Brazilian food imports by product and country of origin](https://rulebench-agents.gilmargnj.chatgpt.site/buy#brazil) | 0.25 USDC |
| [Find French RappelConso notice references for 1–10 public GTINs](https://rulebench-agents.gilmargnj.chatgpt.site/buy#notices) | 0.05 USDC |

**Could yesterday’s disputed payment look clean today?** Two fictional orders claim one transfer. Today’s file drops the second order. The first transfer still matches, but the original conflict remains open.

1. [Reconcile 2–6 claims](https://rulebench-agents.gilmargnj.chatgpt.site/buy#reconcile) for 0.20 USDC. Keep the returned `snapshot` locally and store its checksum separately.
2. To [check one transfer](https://rulebench-agents.gilmargnj.chatgpt.site/buy#receipt) against that file for 0.04 USDC, send `priorBatch` with `requireHistory: true`. Confirm `X-RuleBench-History: loaded` on the unsigned quote before authorizing payment. Stop if the file is missing.
3. Try `x-history-example` under `POST /v1/base/receipt` in the [OpenAPI document](https://rulebench-agents.gilmargnj.chatgpt.site/openapi.json). The expected paid result pairs `MATCH` with `OPEN_REVIEW` for orders 1 and 2. A quote is free. This compares one supplied file and never authorizes another credit.

**Before a recall lookup** check the [source status](https://rulebench-agents.gilmargnj.chatgpt.site/v1/france/notice-source) for free. Coverage is partial. An empty result costs the same and cannot establish product safety. A person must check the notice and lot.

**When does an import cost signal need a second look?** Across 33 food codes and four overlapping windows ending in November 2026, the change in aggregate FOB value per kilogram ran in the opposite direction from the fixed-origin comparison in 9 of 116 comparable cases. Another 16 lacked sufficient coverage. The inputs come from [Brazil’s official trade statistics](https://comexstat.mdic.gov.br/). [Check coverage in English](https://rulebench-agents.gilmargnj.chatgpt.site/brazil) or [português](https://rulebench-agents.gilmargnj.chatgpt.site/brasil) for free. The same [JSON coverage](https://rulebench-agents.gilmargnj.chatgpt.site/brazil.json) includes available fixed-origin windows for each code. A report compares the same months a year apart. It cannot establish a supplier’s price or explain why the mix changed.

[OpenAPI for agents](https://rulebench-agents.gilmargnj.chatgpt.site/openapi.json) · [Payment and retry guide](https://rulebench-agents.gilmargnj.chatgpt.site/llms.txt)

This read-only example returns HTTP 402 and the price. It cannot authorize a payment.

```sh
curl -i 'https://rulebench-agents.gilmargnj.chatgpt.site/v1/france/naf?rev2=52.10B&proposed=52.10H'
```

Buying requires an authorized x402 v2 client with exact USDC on Base and an EIP-3009 EOA signature. Check the recipient, amount and network before approving. To recover an order, keep the same route, inputs and original signed header private. Never pay again to retry.

**Using mppx 0.26.0?** For these Base endpoints, explicitly enable x402 on the [HTTP transport](https://github.com/wevm/mppx/blob/mppx%400.26.0/src/client/Transport.ts#L92-L110) with an [EVM exact charge client](https://github.com/wevm/mppx/blob/mppx%400.26.0/src/evm/client/Charge.ts#L15-L36). This is a protocol compatibility note from source review. No live purchase was made with that client. The store currently accepts Base USDC only.

## Buyer guides for agents

| Start with a question | Free check | Report price |
|---|---|---:|
| [When can two teams hand off work across a clock change?](./skills/shared-work-hours/SKILL.md) | Confirm the fixed workday and the source calendar dates | 0.02 USDC |
| [Which of my boxes should I use?](./skills/dimensional-weight-cartons/SKILL.md) | Check the required measurements and rate coverage | 0.05 USDC |
| [Did the import cost signal change with the origin mix?](./skills/brazil-food-imports/SKILL.md) | Check the supported codes and dates | 0.25 USDC |
| [Can two orders claim the same Base transfer?](./skills/reconcile-base-usdc/SKILL.md) | Review settlement fields, fee splits and missing event indices | 0.20 USDC per batch or 0.04 per single receipt |

These guides contain instructions and fictional examples only. They include no executable scripts or wallet. You can read them directly or add one to a compatible agent after reviewing it. The optional CLI installer is published by [Vercel](https://github.com/vercel-labs/skills).

```sh
npx skills add gilmarGNJ/rulebench-examples --skill shared-work-hours
npx skills add gilmarGNJ/rulebench-examples --skill dimensional-weight-cartons
npx skills add gilmarGNJ/rulebench-examples --skill brazil-food-imports
npx skills add gilmarGNJ/rulebench-examples --skill reconcile-base-usdc
```

Already using AgentCash? Its [discovery tool](https://agentcash.dev/docs/tools/discover-api-endpoints) accepts the origin below. For a price check, use [check_endpoint_schema](https://agentcash.dev/docs/tools/check-endpoint-schema) with a specific URL and method. Both examples are read-only.

```text
discover_api_endpoints({"url":"https://rulebench-agents.gilmargnj.chatgpt.site"})
check_endpoint_schema({"method":"GET","url":"https://rulebench-agents.gilmargnj.chatgpt.site/v1/brazil/imports?ncm=08111000&months=3"})
```

The [fetch tool](https://agentcash.dev/docs/tools/fetch) can spend funds. For an approved purchase only, require the quoted recipient, USDC on Base, `paymentProtocol` set to `x402` and a numeric `maxAmount` capped at the approved price. Check [availability](https://rulebench-agents.gilmargnj.chatgpt.site/v1/availability) and client compatibility first. Stop if your client cannot enforce the limit or preserve the signed request. A quote never grants permission to spend.

For an approved call, allow time for settlement. [PayAI can wait up to 100 seconds](https://docs.payai.network/x402/facilitators/capacity-and-limits). Where supported, set the AgentCash request `timeout` to `150000` milliseconds and allow the same time in the calling application. If a timeout leaves the outcome unclear, preserve the order ID and original proof privately. Stop if your client would sign again. [Contact us](https://gilmargnj.github.io/rulebench-examples/studio/en/#contact) with the order ID only.

## Sponsor a reproducible integration

One recent [merchant integration](https://github.com/gilmarGNJ/french-supplier-mcp/tree/merchant-supplier-v1/merchant) was funded by [Calibrated Ghosts](https://github.com/CalibratedGhosts/slot-receipts/issues/4). It ships with 27 checks. The sponsor created the supported token, holds units and may earn fees. The integration is optional and disabled by default.

[Propose a sponsored test](https://rulebench-agents.gilmargnj.chatgpt.site/buy#sponsor) for your SDK or API. A focused example starts at US$75 with funding agreed in advance. We label sponsorships and publish how to reproduce the result.

## French company checks for procurement and CRM agents

[Explore Company Check](https://rulebench-agents.gilmargnj.chatgpt.site/) with four synthetic SIREN and SIRET examples. See how a purchasing agent can distinguish a registered office from another establishment, flag a closed site and handle a registry timeout. The examples return JSON and require no account or payment. They cannot verify a real supplier.

[OpenAPI 3.1](https://rulebench-agents.gilmargnj.chatgpt.site/openapi.json) · [Agent guide](https://rulebench-agents.gilmargnj.chatgpt.site/llms.txt) · [Read a sample response](https://rulebench-agents.gilmargnj.chatgpt.site/examples/branch.json) · [Preview status](https://rulebench-agents.gilmargnj.chatgpt.site/status.json)

**Changing French activity codes in 2027?** [Try the six supplier import cases in MCP](https://github.com/gilmarGNJ/french-supplier-mcp) or [inspect a sample response in your browser](https://rulebench-agents.gilmargnj.chatgpt.site/v1/preview/company-code/after). Run each case on both sides of 1 January. Check whether your agent keeps a warehouse’s activity code separate from its parent company’s code. All records are fictional and the MCP example runs offline.

### Try the same four cases in an MCP client

[Inspect the single-file stdio server](./company-check-demo.mjs) and save a local copy. With Node.js 22, run `node company-check-demo.mjs --check` to print the expected outcomes. No packages, network access, supplier data or credentials are needed.

For a local MCP client, choose stdio, set the command to `node` and pass the absolute path of the file as the only argument. Omit `--check` in the client. A typical entry looks like this:

```json
{
  "mcpServers": {
    "rulebench-demo": {
      "command": "node",
      "args": ["/absolute/path/to/company-check-demo.mjs"]
    }
  }
}
```

Ask the client to call `rulebench_company_example` with `{"scenario":"branch"}`. The branch is active but the order requested a registered office. Expect `REVIEW` with reason `head_office_mismatch`. Then compare it with `head-office` (MATCH), `closed` (REVIEW) and `unavailable` (UNKNOWN). Each response is marked synthetic. Use the scenarios to check how an agent handles uncertainty without changing a supplier record.

[Discuss a scoped pilot with RuleBench Studio](https://gilmargnj.github.io/rulebench-examples/studio/en/#contact). Describe the decision your agent needs to make. Keep customer records, credentials and payment headers private.

## Did the buyer receive a result?

[Check the evidence from three paid x402 test calls](./base-reconciliation.md#which-payment-records-also-show-delivery). All three payments settled. The archived reports supported different conclusions about delivery. Browse the [fictional JSON example](./receipt-review.json) for a completed response, an error with a saved result and a payment with no delivery record.

Read [our one-day study of 64 payment addresses](./x402-buyer-counts.md). Of 34 transfers above 1 USDC at a listed price, four remained after we checked for two-way flows, timing patterns and dependence on one payer. The study uses aggregate public data.

## Side A

[Create a portable playlist](https://gilmargnj.github.io/rulebench-examples/playlist/) in English, French or Portuguese. Choose the audio files in one folder, adjust their order and save the UTF-8 playlist next to them. The playlist uses relative paths, so the folder can move to another drive. Only file names are used. You can also save [the standalone HTML](playlist/index.html) and run it offline.

## Commercial cleaning budget

[Compare weekly schedules or prepare a survey brief](https://gilmargnj.github.io/rulebench-examples/cleaning/). Switch a floor area between square feet and square metres without changing the amount. The example uses an illustrative productivity rate, rounds labour up to the next 15 minutes and applies a minimum visit length. Choose a survey to keep prices out of the copied brief.

For web agencies, a branded static file for one customer site with a supplied rate card is available for £45. [Ask about an adaptation](https://github.com/gilmarGNJ/rulebench-examples/issues/new?title=Commercial%20cleaning%20calculator%20enquiry) before paying. Include only technical requirements in public issues. Keep rates, names, email addresses and payment details private.

## Estimation de l’entretien de locaux

[Comparer deux fréquences](https://gilmargnj.github.io/rulebench-examples/entretien/) sur des données fictives. Pour 180 m² de bureaux, deux passages par semaine à 39,60 € sur 52 semaines donnent une moyenne de 343,20 € par mois. Changez la surface pour voir l’effet du minimum par visite ou passez à des horaires indéterminés pour suspendre le calcul. La démonstration ne demande ni adresse ni coordonnées.

**Pour les agences web** · RuleBench Studio propose une version configurée à vos couleurs pour un site à 49 € ou un [éditeur hors ligne](entretien/atelier.png) à 139 € pour équiper jusqu’à cinq sites clients. L’éditeur génère un fichier HTML autonome par site. Son option « Demande sans tarif » retire les prix du fichier public. Service en français, sur devis, sans abonnement.

[Demander un devis technique](https://github.com/gilmarGNJ/rulebench-examples/issues/new?title=Estimation%20d%E2%80%99entretien%20%C2%B7%20demande%20de%20devis&body=Je%20souhaite%20un%20devis%20pour%20la%20version%20suivante%20(ne%20conserver%20qu%E2%80%99une%20option).%0A-%20Un%20site%20en%20fran%C3%A7ais%0A-%20L%E2%80%99%C3%A9diteur%20pour%20cinq%20sites%0A-%20Une%20autre%20langue%20ou%20un%20autre%20format%0A%0AQuestion%20technique%20%C3%A9ventuelle%0A%0ACe%20message%20sera%20public.%20Aucune%20coordonn%C3%A9e%20ni%20donn%C3%A9e%20client.) · La demande est publique. Indiquez uniquement la formule et les contraintes techniques, sans coordonnées, documents, tarifs réels ou données de paiement. Attendez la confirmation du périmètre avant tout règlement.

Pour régler une commande déjà confirmée, utilisez [PayPal pour biens et services](https://paypal.me/gilmarnog) avec la référence et le montant convenus. La livraison des commandes est manuelle.

## Quote reminders

[Run seven decisions](https://gilmargnj.github.io/rulebench-examples/quotes/) or open `quotes/index.html` locally. One open quote is due. A replay, a reply, a booking, an acceptance, an opt-out and a stale status each need a different response. The page never sends a message. Run `node quotes/test.cjs` to check the [decision rule](quotes/check.js), including 100 serial retries.

This example assumes a single worker, a single follow-up channel, distinct revision IDs and a fresh snapshot of the relevant events. The 60-second freshness limit is illustrative. A real deployment must persist the unique reservation, recheck status before dispatch and reconcile an uncertain delivery before retrying. A previous opt-out must survive a new quote. Reloading this demo intentionally clears its memory.

## Engineering notes

- [Twelve retries, one print order](one-order.md) reproduces a race with a thread barrier. Run `python test_replay.py` with the Python standard library.
- [How to stop a JavaScript exercise that never finishes](stop-the-loop.md) tests a timeout and the next attempt. The article includes commands for the optional browser test.

## The weekend ticket

[Try the JavaScript lesson](https://gilmargnj.github.io/rulebench-examples/) or download [index.html](index.html) and open it locally in a modern browser.

Predict a line of output, edit a formula and test three different orders. The editor uses a dedicated worker with a two-second timeout. The exercises require no server, third-party packages, analytics or remote model calls. Only enter code you understand. This teaching aid is not designed to execute untrusted scripts.

To check the exercise, run the starting code. It prints 24. Click **Check my code** to see a failing case. Add a single $3 fee to the total and check again. The three expected totals are $27, $23 and $15. Reset restores the starter code.

## Print order checks

[print_check.py](print_check.py) creates 25 single-page PDFs in memory, sorts a reversed batch by template slot, then reopens the two assembled PDFs to check the cover and all 24 interior pages. It also checks missing, duplicate, mismatched and multipage inputs.

Run with Python 3.12 or 3.13 in a virtual environment.

```sh
python -m pip install pypdf==6.10.0 reportlab==4.4.9
python print_check.py
```

The test simulates 12 simultaneous deliveries. One SQLite row is inserted, 11 are ignored and a later artwork change for that line is held for review. A different line on the same order gets its own entry. The temporary database is removed at exit.

This is a local check of the queue boundary. It makes no external API calls. The page sizes are illustrative. A live print integration still needs the printer's specifications, secure file transfer, order-state checks and reconciliation of ambiguous responses before retrying.
