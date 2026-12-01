# Send to Reverb: the relay

Status (2026-11-30): the relay code is written and passes 24 tests on a computer, using
stand-ins for GitHub and Reverb (`node tools/reverb-relay/test.mjs`). It is **not online**
and has **never talked to Reverb**. The horn page's "Send to Reverb" panel is still practice mode.

## What it does

Charley clicks Send to Reverb on a horn page. The relay:

1. Accepts requests only from the shop website.
2. Checks that the person is logged in on the staff page and is allowed to change the website.
3. Reads the saved horn from GitHub. It never trusts what the browser sends.
4. Refuses if anything is missing:
   - no Reverb condition chosen (we never guess);
   - no photos;
   - no shipping profile;
   - for the real shop, a horn that isn't "Available".
5. Creates a **draft** on Reverb and returns its link. It never publishes. Charley reviews and
   publishes on Reverb himself.

It uses Reverb's **test site** (sandbox) until someone deliberately switches it to the real shop.
With no Reverb key set, it only shows the draft it would send and sends nothing.

## Not yet proven

- **The staff check against the real staff login.** It was tested with stand-in passes only.
  It must be tried for real once the relay is online, both logged in (works) and logged out (refused).
- **Reverb's exact rules,** from pages that could not be read on 2026-11-30:
  - that a new listing is a draft unless it is published;
  - the category for trumpets, flugelhorns and cornets;
  - the condition ID for "Non Functioning". It is refused until confirmed.
  - The first sandbox draft settles these.

## Hookup steps, in order (each needs GAJ's OK)

1. **GAJ:** approve putting the relay on the shop's Cloudflare account, next to the staff-login relay (`trumpetshop-login`).
2. **Charley, on reverb.com:** create a shipping profile, and create an API key for the shop
   (Reverb account settings). He pastes the key into Cloudflare himself:
   dashboard > Workers > trumpetshop-reverb > Settings > Variables > add secret `REVERB_TOKEN`.
   Nobody else sees it, and it is never put in this project.
3. **Us:** put the relay online and connect the horn page's button to it. Then test, in this order:
   - logged out: refused;
   - logged in, horn not ready: lists what's missing;
   - one sandbox draft, checked on sandbox.reverb.com.
4. **GAJ and Charley:** decide when to switch `REVERB_ENV` to `production`. Then one real draft,
   reviewed by Charley before any other horn is sent.

## Selling in two places

When a horn sells on Reverb, mark it Sold on the website the same day. Making that automatic is a later step.
