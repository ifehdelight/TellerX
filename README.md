# TellerX

TellerX is a browser-based ATM simulator built with plain HTML, CSS, and JavaScript. It demonstrates a login flow, a local demo balance, deposits, withdrawals, transfers to a built-in demo recipient, and transaction history.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step or dependencies are required.

## Demo behavior and limitations

- Sign in with any non-empty name and password. The password is only checked for presence and is never saved; this is a UI demo, not real authentication.
- Each browser stores its own demo account data in `localStorage`. New accounts start with a simulated $500 balance. Clearing site data resets the simulator.
- The transfer page sends simulated funds to the fixed demo recipient shown on the page. No external payment or bank transfer occurs.
- Do not use real credentials, payment information, or sensitive data. A production banking application requires a secure server, real identity verification, authorization, and server-side transaction processing.

## Features

- Responsive, accessible interface with shared navigation and sign-out.
- Demo sign-in and per-browser account session.
- Deposit and withdrawal validation with balance checks.
- Transfer validation and insufficient-funds handling.
- A transaction ledger with descriptions, timestamps, and signed amounts.
- Currency values are stored as integer cents to avoid common floating-point rounding errors.
