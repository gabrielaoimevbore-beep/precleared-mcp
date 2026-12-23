# Precleared plugin for Claude

**Is your agent allowed to send that?** Before the first cold email to a new address, Precleared says whether that email is allowed: a verdict per address, the rule quoted with its source, what the footer must include and a signed receipt anyone can verify. It covers recipients in the UK, the US, Canada, Germany, France, Australia, Ireland, the Netherlands, Spain, Italy, Latvia, the United Arab Emirates, Egypt and Qatar.

## What's in the plugin

- **The Precleared connector**, the hosted MCP server at `https://precleared.dev/mcp`, with four tools: `contact_check` (the check), `verify_receipt` (proof of a past check), `suppress_contact` (your opt-out list) and `link_account` (use your own Precleared account).
- **The `cold-email-check` skill**, which tells Claude when to run a check (before the first cold email to a new address, not for invoices or replies), how to fill in the facts without guessing, what to do with each verdict and where to keep the receipt.

Nothing runs on your computer: there are no scripts or packages, and no API key goes in a file.

## Install

**Claude Code:**

```
/plugin marketplace add gabrielaoimevbore-beep/precleared-mcp
/plugin install precleared@precleared
```

If you added the Precleared MCP server separately before, remove it so the tools don't appear twice.

**Claude.ai, the desktop app and Cowork:** add the Precleared connector from the Connectors directory, or add this plugin from Plugins once it is listed there.

## Try it

> Before I email info@greggs.co.uk, check with Precleared whether a cold email to them is allowed. I'm a UK business and the address is published on their website.

Claude calls `contact_check` and shows the answer: here, OK to email, matched to the company at Companies House, the PECR rule with its source, what the footer must include and the receipt id.

## Allowance and accounts

You can start without signing in. People in Claude who haven't signed in share a small pot of free checks each day. For your own allowance, ask Claude to link your Precleared account: it calls `link_account` and asks you to sign in. It's free and needs no card: 100 checks a day for 14 days from your first check, then 100 a month. Plans and packs: https://precleared.dev/#pricing

## Good to know

Precleared is decision support with sources, not legal advice. It doesn't write or send email, and nothing is sent to the recipient.

- Docs: https://precleared.dev/docs
- Rules, with sources: https://precleared.dev/rules
- Privacy: https://precleared.dev/privacy
- Terms: https://precleared.dev/terms
- Support: support@precleared.dev

Licence: MIT, see [LICENSE](LICENSE).
