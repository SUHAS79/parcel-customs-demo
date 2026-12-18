# Parcel Customs Helper – prototype

Student prototype for the Digital Business Models course (WHZ, 2026/27).
Helps a private person send a parcel abroad: check every item, get the customs code,
see what the receiver will pay, and print a CN23 customs form.

Live: https://parcel-customs-demo.vercel.app

## Data
- `items.js` – ~400 everyday items with plain names, search words, HS code, typical value (our estimate, INR) and a simple allowed / check / not-allowed rule. Built from `data-src/curated.txt` with `data-src/make_data.py`.
- `hs-codes.js` – all 5,613 six-digit Harmonized System 2022 codes with official descriptions, from github.com/datasets/harmonized-system (UN Comtrade).

Demo only: values, exchange rates and rules are simplified and are not legal advice. Official rules: zoll.de.
