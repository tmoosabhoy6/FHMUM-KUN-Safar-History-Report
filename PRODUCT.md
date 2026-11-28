# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Office staff of Faiz-e-Husaini Mumbai (FHMUM), working at a desk on a desktop or laptop (confirmed by the owner, November 2026). They check how often someone has been to Karbala and Najaf, usually from ITS numbers pasted out of a message or a spreadsheet, and they prepare the arrivals report for upcoming tours. Phones must work, but the desk layout leads.

## Product Purpose

Read NKERP (read-only) and answer two questions. Look up ITS: for any list of ITS numbers, from any office, how many times each person has visited, their most recent trip, every earlier trip and any trip already booked. Arrivals report: every adult arriving with a given office in a date range, grouped by arrival date and tour, with each tour's flights. Both download as Excel. Success is an answer staff can trust without opening NKERP.

## Positioning

A whole pasted message becomes a list of ITS numbers, and the history comes from every office in NKERP, not only FHMUM.

## Operating Context

- A Cloudflare Worker serves the page files in `public/` (embedded at build time by `scripts/embed-site.js`) and a small read-only API under `/api/`.
- The NKERP login is a Worker secret; nobody types it. An optional access-code screen exists and is switched off.
- Excel files are written in the browser with ExcelJS.

## Capabilities and Constraints

- Counting rules (what counts as a visit, the adult age rule) and the Excel layouts are fixed product behaviour. Visual work must not change them. `npm test` covers them.
- The app never writes to NKERP.
- Up to 400 ITS numbers per search; at most two months per arrivals report.

## Brand Commitments

- One shared visual identity across Ziyarat quotes, its marketing copy and Kun Safar History (confirmed by the owner, November 2026).
- The identity is the "White and gold thread" direction chosen by the owner; it is recorded in DESIGN.md.

## Product Principles

1. Paste anything, get an answer.
2. One clear count per person, with the evidence one click away.
3. Read-only, and it says so.
4. Colour carries meaning (visited, booked, not found), never decoration.

## Accessibility & Inclusion

WCAG 2.1 AA is the working target: text contrast, visible keyboard focus, labelled inputs, and tap targets that work on a phone.
