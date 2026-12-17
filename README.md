# Facture DZ

Offline invoices and quotes for Algerian freelancers and small businesses.

*Devis et factures hors ligne, conformes aux mentions algériennes : NIF, NIS, RC, AI, TVA, droit de timbre et montant en lettres en français et en arabe.*

**Live demo:** [alphabdoun.github.io/facture-dz](https://alphabdoun.github.io/facture-dz/?demo) (sample data, stored only in your browser)

![Documents](docs/screenshots/documents.png)

Many small businesses in Algeria still write invoices by hand or in a Word template, recomputing TVA and the cash stamp duty each time and spelling out the total in words. Facture DZ does that in the browser, with no account, no server and no internet connection once loaded. Everything stays on the device.

## Features

- **Invoices and quotes** with yearly, gap-free numbering (`FAC-2026-0001`, `DEV-2026-0001`). Numbers are assigned when a document is issued, issue dates must stay chronological, and issued documents are locked.
- **Algerian mentions**: RC (or auto-entrepreneur card), NIF, NIS and AI for both parties, legal form, activity, capital, bank and RIB.
- **TVA per line** at 19 %, 9 % or 0 %, grouped by rate on the totals. An IFU mode removes TVA and prints the corresponding mention.
- **Droit de timbre** on cash payments, computed per the 2025 finance law (see below). Card, Edahabia, cheque and transfer payments are exempt.
- **Amount in words** in French and in Arabic, with correct noun agreement (`اثنا عشر ألفا وخمسمائة دينار جزائري`).
- **Line discounts**, fractional quantities and free units (h, mois, forfait).
- **Quote to invoice** conversion, duplication, payment tracking and cancellation. A cancelled invoice keeps its number and is watermarked *facture annulée*.
- **Client list**. Each document keeps a snapshot of the client as it was when issued.
- **PDF export** through the browser's print dialog: a clean A4 page with selectable text.
- **Backups**: export and restore all data as a JSON file to move between devices.
- **Installable** as a PWA and usable offline.

| Editor with live preview | Exported PDF |
| --- | --- |
| ![Editor](docs/screenshots/editor.png) | ![PDF](docs/screenshots/invoice-pdf.png) |

![Clients](docs/screenshots/clients.png)

A sample export is in [docs/sample-invoice.pdf](docs/sample-invoice.pdf). All names and identifiers in the screenshots are invented.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # static build in dist/
```

Open `http://localhost:5173/?demo` to start with sample data. The build in `dist/` is plain static files and can be hosted anywhere or opened from a local server.

## Tax rules implemented

| Rule | Implementation |
| --- | --- |
| TVA | 19 % standard and 9 % reduced (Code des TCA, art. 21 and 23), computed once per rate on the summed base |
| Stamp duty on cash payments | Code du timbre art. 100-I as rewritten by the 2025 finance law: exempt up to 300 DA, then 1 DA per 100 DA up to 30 000 DA, 1.5 DA up to 100 000 DA and 2 DA above. One rate for the whole amount, each started block of 100 DA counts, minimum 5 DA, no ceiling |
| Electronic payments | Exempt from the stamp duty (art. 258 quinquies) |
| Invoice mentions | Executive decree 05-468: parties, identifiers, numbering, payment method and due date, unit and total prices before tax, taxes, total in figures and words |

The duty is applied to the amount including TVA. Rates change with finance laws, so check them against the current texts before relying on the result; they are isolated in [`src/lib/fiscal.ts`](src/lib/fiscal.ts).

## Design notes

- Amounts are integers in centimes end to end, so totals never drift.
- The domain logic (`src/lib`) is plain TypeScript with no React dependency and is fully unit-tested: totals, stamp duty brackets, French and Arabic number words, numbering and backup parsing.
- State lives in a reducer persisted to `localStorage`; there is no backend.
- Printing uses a dedicated A4 stylesheet, so the PDF matches the on-screen preview.

## Stack

React 19, TypeScript (strict), Vite, Vitest. No UI or PDF library.

## License

MIT
