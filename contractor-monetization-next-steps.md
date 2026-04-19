# Quebec Trades Contractor Monetization Next Steps

## Recommended order of work

The best immediate objective is to confirm that the new contractor checkout flow works in practice, not only in code. For that reason, the first track below focuses on a controlled **Stripe sandbox test**, while the second track defines what Quebec Trades should do operationally after a contractor has paid. Together, these two steps turn the current implementation into a working business process.

| Sequence | Focus | Outcome |
|---|---|---|
| 1 | Stripe sandbox checkout test | Confirms payment launch, redirects, and webhook handling behave as expected |
| 2 | Post-purchase fulfillment workflow | Ensures each paid contractor package is actually delivered consistently |

## Part I — Stripe sandbox test checklist

The purpose of this test is to verify the entire flow from the public pricing page through payment completion and follow-up handling. Because the checkout implementation already passes type checking, tests, and build validation, this phase should concentrate on **behavior in the real hosted preview** rather than code structure.

| Step | What to do | Expected result |
|---|---|---|
| 1 | Claim the Stripe sandbox using the claim link already provided in this project context | The Stripe test environment becomes active and usable |
| 2 | Open `/for-contractors` in the live preview | The bilingual contractor pricing page loads with the three plans and intake form |
| 3 | Submit the form once with a monthly plan, such as **Featured Listing** | A secure checkout session opens in a **new tab** |
| 4 | Complete payment with test card **4242 4242 4242 4242** | Stripe accepts the payment in sandbox mode |
| 5 | Confirm the browser lands on `/for-contractors?checkout=success` after payment | The page shows the payment success message |
| 6 | Repeat with a second attempt, then cancel checkout before payment | The browser returns to `/for-contractors?checkout=cancelled` |
| 7 | Review the Stripe webhook delivery log in the Stripe dashboard | The webhook should show a successful response from `/api/stripe/webhook` |
| 8 | Confirm that Quebec Trades receives the expected owner notification or operational signal | You have a usable record of the purchase details for fulfillment |

The test should be run twice: once for a **subscription plan** and once for the **one-time premium profile setup** plan. That confirms both checkout modes are functioning correctly.

### Suggested test record template

To keep the test organized, I recommend logging each run in a simple table like the one below.

| Test case | Plan used | Payment outcome | Redirect outcome | Webhook outcome | Notes |
|---|---|---|---|---|---|
| 1 | Featured Listing | Pending | Pending | Pending | Use success path |
| 2 | Premium Profile Setup | Pending | Pending | Pending | Use cancel or success path as needed |

## Part II — Simple post-purchase fulfillment workflow

The current implementation is intentionally lightweight, which is appropriate for Quebec Trades at this stage. Instead of adding database-heavy back-office tooling immediately, I recommend a **manual-but-structured operating workflow**. This gives you reliable delivery without introducing unnecessary complexity too early.

### Operating model

When a contractor completes checkout, Quebec Trades should treat that event as the start of a fulfillment process with a small number of clearly defined statuses.

| Status | Meaning | Owner action |
|---|---|---|
| New purchase | Payment completed and purchase details received | Review the incoming package details |
| In review | Quebec Trades is confirming the contractor information and requested upgrade | Validate website, city, and contact details |
| In production | The paid directory upgrade is being applied | Update listing placement, badge, or profile content |
| Delivered | The purchased package is live on the site | Send confirmation to the contractor |
| Follow-up needed | Something is missing or unclear | Contact the contractor for clarification |

### Fulfillment process by step

After each successful purchase, the owner should review the submitted company information the same day or next business day. The first decision is whether the request is complete enough to fulfill directly. If the intake looks complete, Quebec Trades can move the purchase into production immediately. If information is missing, the purchase should move into **Follow-up needed**, and the contractor should receive a short request for clarification.

| Fulfillment step | What Quebec Trades should do | Recommended turnaround |
|---|---|---|
| Review intake | Check company name, contact, city, website, and notes | Same day or next business day |
| Confirm package scope | Verify what was purchased: featured placement, verified badge, or premium setup | Same review session |
| Apply the upgrade | Update the site content and placement manually | Within 1–3 business days |
| Confirm completion | Send a short completion message to the contractor | Immediately after publishing the change |
| Archive the job | Store the purchase email and notes in a single folder or spreadsheet row | Same day as delivery |

### Minimal tools I suggest using

At this stage, the simplest reliable setup is a small shared operations stack rather than new custom software.

| Need | Suggested lightweight tool | Why it is enough for now |
|---|---|---|
| Intake tracking | Google Sheet, Airtable, or Notion table | Gives you a single queue without engineering overhead |
| Purchase evidence | Stripe dashboard plus owner notification | Keeps payment truth in Stripe and business notes in one place |
| Delivery checklist | A plain checklist template per package | Ensures each package is fulfilled consistently |
| Client follow-up | Gmail templates | Makes clarification and completion messages faster |

## Recommended fulfillment checklist by package

Each contractor package should have a fixed delivery checklist so the work is repeatable.

| Package | Core delivery actions |
|---|---|
| Featured Listing | Move listing into priority placement zones, confirm category placement, confirm visibility on homepage or featured areas |
| Verified Contractor | Apply verification treatment, confirm trust-oriented profile presentation, verify core business details before publishing the badge |
| Premium Profile Setup | Improve profile copy, expand service-area presentation, improve media or business description, publish the upgraded profile |

## My practical recommendation

I would avoid building a payment history dashboard or deeper internal admin tooling until you have a small number of real contractor purchases and can see the operational patterns. The leanest path is to first **prove checkout**, then **run fulfillment manually**, and only later automate whichever step becomes repetitive.

If you want the cleanest next move, I suggest this exact sequence: first claim the sandbox, second run two checkout tests, third create a one-page spreadsheet tracker for purchases, and fourth begin fulfilling packages manually from that tracker.
