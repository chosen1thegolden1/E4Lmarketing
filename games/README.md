# E4L Games

Branded mini-games that local businesses give their customers: play for a minute,
win a reward, claim it with a name and email, redeem it in store.

First client: **Pro10** (smoothies, Central Square, Sandton) playing **Blend Rush**:
fruit is tossed up the screen, the player swipes to slice what is on the order
ticket and leaves the junk food alone.

## How it fits together

```
games/
  engine/blend-rush.{html,css,js}   the game itself, shared by every client
  clients/pro10.json                everything client-specific (brand, recipes, rewards, voucher rules)
  build.js                          config + engine -> one self-contained page
  play/pro10/index.html             the built page you host and link from a QR code
```

```bash
node games/build.js          # build every client
node games/build.js pro10    # build one
```

The built page is a single HTML file with no dependencies, so it can be hosted
anywhere (GitHub Pages, a GHL funnel custom-code page, the client's own site).

## New client in three steps

1. Copy `clients/pro10.json` to `clients/<slug>.json` and set `"slug"` to match.
2. Edit brand colours, recipes, rewards, voucher terms and staff PIN.
3. `node games/build.js <slug>` and host `play/<slug>/index.html`.

## What the config controls

| Key | What it does |
| --- | --- |
| `brand` | Name, location line, colours, fonts, vector logo and shop scene (logo, fonts and scene are optional) |
| `game` | Title, tagline, round length in seconds, lives |
| `recipes` | Orders the player fills. Ingredients: `strawberry`, `banana`, `blueberry`, `mango`, `spinach`, `chocolate`, `coconut`, `cinnamon`, `apple`, `tea`, `ginger`, `peanut`, `honey`, `pineapple`, `lime` |
| `rewards` | Score needed, tier name, reward title and detail. Any number of tiers |
| `voucher` | Code prefix, days valid, staff PIN, terms line, optional button link |
| `lead.webhookUrl` | Where claims are POSTed (a GHL inbound webhook). Empty means nothing is sent |

## Lead capture

When `lead.webhookUrl` is set, the page POSTs JSON on three events:
`reward_claimed`, `reward_upgraded`, `reward_redeemed`.

```json
{ "event": "reward_claimed", "first_name": "Thandi", "email": "thandi@example.com",
  "phone": "+27821234567", "instagram": "thandi.m", "marketing_consent": false, "score": 2740, "tier": "Silver",
  "reward": "R20 off a smoothie", "voucher_code": "P10-S-M4FKA",
  "voucher_expires": "2027-01-04T12:37:20.239Z",
  "client": "pro10", "game": "Blend Rush", "source": "e4l-games" }
```

With `lead.trackPlays` on, every finished round also sends an anonymous
`game_finished` event (score and tier only), so a monthly report can show plays,
claims, redemptions and new contacts.

Name and email are required; WhatsApp number and Instagram handle are optional and
arrive as empty strings when skipped.

Marketing consent is a separate, unticked checkbox. Only message people where
`marketing_consent` is `true`.

## Selling it

`sales/pro10-one-pager.pdf` is the printable leave-behind (source: the `.html` next to it).

## Limits to know before selling it

- Vouchers and the one-claim-per-day rule live in the player's browser. Clearing
  browser data or using another phone gets around them. The staff PIN is in the
  page source. This is fine for low-value rewards; for anything worth abusing,
  verify codes against the webhook records (a small backend).
- Without a webhook URL, no player details leave the phone, so there is no lead list.
- Reward thresholds were set from automated play-tests, not real customers.
  Watch the first week of scores and adjust `rewards[].min`.
