# Precleared for Google Antigravity

Precleared tells your agent whether a cold or marketing email to one address is allowed before it sends. Each answer gives a verdict, the rule with its source, what the footer must include and a signed receipt anyone can open.

## Before you install

Nothing to set up. You can start with no sign-in and no key: 3 checks a day, shared by everyone on the same network. A free key from https://precleared.dev/get-key gives you your own 100 checks a day for 14 days from its first check, then 100 a month.

## What it adds

- **An MCP server**, `https://precleared.dev/mcp`, with four tools:
  - `contact_check`: the check itself, one address per call.
  - `verify_receipt`: fetches a past check by its receipt id.
  - `suppress_contact`: keeps your opt-out list, so later checks on those addresses answer `blocked`. Needs a free key.
  - `link_account`: signs in to your own Precleared key.
- **A skill**, `/cold-email-check`: when to run a check, how to fill in the facts without guessing, and what to do with each answer.

## Try it

- "Before I email info@example.co.uk about bookkeeping, check I'm allowed. I found it on their website."
- "Check every address in leads.csv with Precleared before my script sends anything."
- "I'm in the UK. Can I send a cold email about bookkeeping software to info@example.de? Check it and show me the rule."

## What the answers mean

| Verdict | What your agent should do |
| --- | --- |
| `ok_to_email` | Send, with a footer that meets `footer_text` |
| `consent_needed` | Don't send. Follow `next_step`, usually to get consent first |
| `blocked` | Don't send |
| `unknown` | Don't send yet. A fact is missing, so add it and check again |

## Countries

Fourteen: the UK, the US, Canada, Germany, France, Australia, Ireland, the Netherlands, Spain, Italy, Latvia, the United Arab Emirates, Egypt and Qatar.

## What is sent

The address and the facts your agent passes with it, such as your country, the company name and where the address came from. If your agent also passes a draft to have its footer checked, the draft isn't stored. Nothing is sent to the recipient. See https://precleared.dev/privacy.

It is not needed for invoices, receipts or other transactional email. Decision support with sources, not legal advice.

Docs: https://precleared.dev/docs
Help: support@precleared.dev
