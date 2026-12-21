# RuleBench examples

Small, independent engineering samples built with AI assistance. They use synthetic inputs, work without an account and contain no client work.

## Estimation de l’entretien de locaux

[Comparer deux fréquences](https://gilmargnj.github.io/rulebench-examples/entretien/) sur des données fictives. Pour 180 m² de bureaux, deux passages par semaine à 39,60 € sur 52 semaines donnent une moyenne de 343,20 € par mois. Changez la surface pour voir l’effet du minimum par visite ou passez à des horaires indéterminés pour suspendre le calcul. La démonstration ne demande ni adresse ni coordonnées.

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
