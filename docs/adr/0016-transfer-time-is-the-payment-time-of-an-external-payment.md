# The transfer time, not the verification time, is when an external payment was paid

**Status:** accepted — 2026-12-11

When an admin confirms an external payment, they record the **transfer time**: the date and time the money left the customer's bank, read from the bank statement and prefilled with the moment the customer declared the receipt. That time is stored as the attempt's `completedAt`, which is what an operation reads to decide which weekly purchase the demand joins. The moment the admin pressed confirm stays in the audit log. Before this, `completedAt` was the click, so a transfer made on Tuesday and verified on Thursday fell outside the Wednesday closing's operation window, contradicting the terms the customer accepted ("para el cierre cuenta la hora en que hiciste la transferencia") — QA #127, #142.

## Considered options

- **Keep the verification time and warn the admin to verify before the closing.** No new input, but the outcome depends on how fast an admin works, and the published terms would have to say so.
- **Use the declared time automatically.** No admin input, but it is the time of the customer's report, not of the transfer: a late report would move the order a week, and a report made before transferring would move it earlier than the money.
- **A separate `transferredAt` column, leaving `completedAt` as the verification time.** Keeps both facts as columns, but every reader of the payment time — operation eligibility, cut absorption by payment date — would need to branch on the provider. Storing the payment time in the column they already read keeps them provider-agnostic, as ADR 0010 intended.

## Consequences

- For an external payment, `completedAt` can be earlier than the moment the attempt changed state. Nothing may assume `completedAt ≥ updatedAt` or read `completedAt` as "when the admin acted".
- A late verification can backdate a payment into a window whose operation already ran. "Nueva operación" therefore proposes its window from the weekly closing ("Hasta" = the last closing) and starts "Desde" at the oldest paid demand not yet aggregated, so such a payment joins the next purchase instead of being left out. It also warns about transfers declared before the closing and still unverified.
- The transfer time may not be in the future. One earlier than the attempt's creation is allowed with a warning: a customer can transfer before confirming.
