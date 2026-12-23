---
name: cold-email-check
description: Checks whether a cold or unsolicited marketing email to a specific address is allowed before it is sent, under UK (PECR, UK GDPR), US (CAN-SPAM), Canadian (CASL), German (UWG), French (CPCE), Australian (Spam Act), Irish (S.I. 336/2011), Dutch (Telecommunicatiewet), Spanish (LSSI), Italian (Privacy Code), Latvian (Information Society Services Law), UAE (PDPL), Egyptian (Personal Data Protection Law) and Qatari (Personal Data Privacy Protection Law) rules, using the Precleared connector. Use when the user wants to send, schedule or load first-touch outbound or prospecting emails to specific people who are not already customers, or to vet a cold outreach list before a campaign. Returns a verdict per address, the rule behind it, what the email's footer must include and a signed receipt. Not for transactional email such as receipts, invoices or password resets, replies to someone who wrote first, newsletters to opted-in subscribers, or writing a template before there are recipients.
license: MIT
compatibility: Uses the Precleared connector that comes with this plugin (https://precleared.dev/mcp). Needs network access to precleared.dev.
metadata:
  author: Precleared
  version: "1.5.1"
  homepage: https://precleared.dev
---

# Cold email check

Before the first cold email to a new address, ask Precleared whether that email is allowed. This plugin connects Claude to four Precleared tools:

- `contact_check`: the check itself, one address per call.
- `verify_receipt`: fetches a past check by its receipt id, with its signature, as proof.
- `suppress_contact`: keeps the user's opt-out list, so later checks on those addresses answer `blocked`.
- `link_account`: links the connector to the user's own Precleared account, allowance and plan.

Each check returns a verdict, the rule that decided it with its source, what the footer must include and a signed receipt. Nothing is sent to the recipient, and a check usually takes a few seconds.

## When to check

Check each new recipient once, before the first cold email, when:

- the email markets or sells something (a product, a service, a partnership) to someone who has not asked to hear from the sender and is not already a customer. Having someone's address, from a business card, a form or a directory, is not the same as them asking to hear from the sender, and
- there is a specific address or company to check. A template with no recipients needs no check.

Precleared has full rules for recipients in the UK, the US, Canada, Germany, France, Australia, Ireland, the Netherlands, Spain, Italy, Latvia, the United Arab Emirates (UAE), Egypt and Qatar. For many other European countries it answers `consent_needed`, and elsewhere `unknown`. The sending business must be based in one of those fourteen countries. If it is based anywhere else, tell the user Precleared can't assess it rather than running a check.

Skip transactional email (receipts, invoices, password resets, delivery updates), replies in a thread the recipient started, and newsletters to people who opted in. Check again if the pitch, or where the address came from, changes.

## Get the facts right

The verdict depends on the facts you pass. Take them from the user or the lead data, and never fill a gap with a guess that makes the answer more convenient.

| Field | What to pass |
| --- | --- |
| `recipient_email` | One address per check. Use `recipient_domain` (for example `acme.co.uk`) only when there is no address yet. |
| `sender_country` | Where the sending business is based, not where the recipient is: `GB`, `US`, `CA`, `DE`, `FR`, `AU`, `IE`, `NL`, `ES`, `IT`, `LV`, `AE` (United Arab Emirates), `EG` (Egypt) or `QA` (Qatar). Ask once if you don't know. Canadian senders must also meet CASL. |
| `address_source` | Where the address came from: `published` (on their website, a profile or a directory), `bought` (a purchased list), `scraped` (collected by a tool), `given` (they gave it to the sender) or `unknown`. Ask the user if it isn't clear, and use `unknown` if they can't say. Never assume `published`. |
| `pitch` | What the email offers, in a few words, for example "bookkeeping software for dental practices". |
| `recipient_country` | Two-letter code, if known. Otherwise Precleared works it out from the domain, company records and the company's website. |
| `default_recipient_country` | Only for a list where every prospect is in one country: used when the recipient's country can't be worked out. `recipient_country` always wins. |
| `company_name` | The company or organisation name, if the lead data has it. For UK recipients it helps find the company at Companies House. |
| `recipient_name` | The person's full name, if known. For UK recipients it is matched against the company's officers. Precleared does not store it. |
| `email` | The draft, if there is one: `{ subject, body, from_name, from_email }`. The answer then includes `email_check`, which says whether the footer has an opt-out, names the sender and, where the rule needs one, carries a postal address. The draft is not stored. |
| `company_number` | UK company number, if known. |
| `pitch_relevant` | `true` if the offer relates to the recipient's job or business, `false` if it doesn't. Leave it out if unsure. |
| `existing_customer` | `true` if they have bought from the sender before (useful in mixed lists). |
| `suppressed` | `true` if the address is on the sender's own do-not-contact list. |

## Run the check

Call `contact_check` once per address with the fields above. If the Precleared tools aren't available in this session (for example the connector was turned off), tell the user and stop. Never guess a verdict.

### Lists

For a lead list of more than a few addresses, offer `link_account` first, so the checks come from the user's own allowance. Then check each distinct address once, in order, and keep a table of the address, the verdict and the receipt id. Tell the user how far you have got as you go. Mark only rows with an `ok_to_email` verdict as ready to send. A row without a verdict has not been checked, so it is not ready.

## Act on the verdict

| Verdict | What to do |
| --- | --- |
| `ok_to_email` | Allowed. If the user asked you to send, send it with a footer that meets `footer_text`: usually who is sending, a postal address and a simple, free way to opt out. `footer_text` describes the requirement; it is not wording to paste. If you passed the draft and `email_check.status` is `fail`, fix what `email_check.missing` lists before sending. |
| `consent_needed` | Don't send the cold email. Follow `next_step`, for example writing to the company's general address (check that address first) or getting consent through a channel the person opened, and tell the user. |
| `blocked` | Don't send. Follow `next_step` and tell the user. |
| `unknown` | Treat it as `consent_needed`. If a missing fact would settle it, such as the recipient's country, a UK company number or where the address came from, get that fact from the user or a record, not a guess, and check once more. |
| no verdict (an error) | Don't send to that address yet. Tell the user what happened and carry on with other work. |

Never change the facts to get a different verdict, and never send a cold email to an address whose check failed.

## Keep the receipt

Save the receipt id with the lead, in a CRM note or a column of the sheet. The receipt records what was asked, what was answered and when. Anyone with the id can open it at `https://precleared.dev/r/<receipt_id>`, and `verify_receipt` returns it with its signature for a client, an auditor or a regulator.

## Opt-outs

As soon as someone replies stop, unsubscribes, bounces or complains, call `suppress_contact` with their address (or the whole domain) and the reason. Every later check on that address then answers `blocked`, free of charge, for every agent using the same Precleared account. Set `remove` to `true` only when the person asks to be emailed again. The opt-out list belongs to an account, so if the connector isn't linked yet, offer `link_account` first.

## Allowance and accounts

- Without an account, checks come from a small daily pot shared by everyone in Claude who hasn't signed in. No sign-in is needed to start.
- To use the user's own allowance, trial and plan, call `link_account`. Claude asks the user to sign in to Precleared. It's free and needs no card: 100 checks a day for 14 days from their first check, then 100 a month. Never ask for, copy or store an API key in a file or a message.
- If a check says the free checks have run out (`daily_limit` or `payment_required`), stop checking, tell the user how many addresses are left unchecked and offer `link_account` or the link the answer gives. Don't try to get round the limit.
- If a check says the key is invalid or revoked, tell the user and offer `link_account` again.

## Good to know

- Precleared reports what the rules say for the facts given, with sources. It is decision support, not legal advice.
- It doesn't write or send the email.
- The rules and their sources: https://precleared.dev/rules. Docs: https://precleared.dev/docs
