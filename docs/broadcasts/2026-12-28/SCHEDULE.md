# Send schedule — week of 2026-12-28

Built by `scripts/build-emails.js`. Every link below is already live in the HTML.

**Who does what:** Claude writes · Claude edits in a second pass · **Chosen approves** ·
**Abdullah loads these into GHL** · Daniel is second eyes on E4L Services and Student.
He gets the schedule and the offers so he can tie traffic and sales back to
the sends.

**Send from:** chosen@mail.e4lmarketingdemos.com — never gsgagency.com.
**Send time:** 8:00 AM Pacific, unless the Day column gives another time.
**Merge tags:** first name `{{contact.first_name}}`, unsubscribe `{{unsubscribe_url}}`. Send yourself a
test first — if either renders literally, fix it once in `scripts/build-emails.js`.

| Send date | Day | Side | File | Subject | Preview text | Sells |
|---|---|---|---|---|---|---|
| 2026-12-28 | Monday | agency | `A1.html` | Who told ChatGPT about your shop? | It can describe your business whether you showed up or not. | Game Plan Call (agency front end) |
| 2026-12-28 | Monday | student | `S1.html` | Does ChatGPT know your barber? | Look them up tonight. What comes back could be your first way in. | From Xbox to Executive (ebook, $9.95) |
| 2026-12-30 | Wednesday | agency | `A2.html` | Are you ready to level up in 2027? | Well, read this closely… | E4L Agency website (Scorecard + Game Plan Call live there) |
| 2026-12-30 | Wednesday | student | `S2.html` | Who are you gonna be by April? | 90 days from New Year's Day is April Fools'. I checked. | From Xbox to Executive (ebook, $9.95) |
| 2027-01-03 | Sunday | agency | `A-SUN.html` | When did you last raise your prices? | Your rent went up. Your suppliers went up. Did you? | Game Plan Call (agency front end) |
| 2027-01-03 | Sunday | student | `S-SUN.html` | Already dreading Monday? | That feeling isn't laziness. It's information. | From Xbox to Executive (ebook, $9.95) |

## Load checklist — tick each one

- [ ] Paste each file's HTML into the GHL email builder (source/code view), one campaign per row.
- [ ] Subject and preview text copied exactly from the table above.
- [ ] Sending address is chosen@mail.e4lmarketingdemos.com.
- [ ] Schedule each at its time: 8:00 AM Pacific on the send date, unless the Day column gives another time.
- [ ] Test send to yourself: first name renders, unsubscribe works, every link opens.
- [ ] Agency rows go to the agency list, student rows to the student list. Never crossed.

## Bench — not scheduled

- `B1.html` — Would your team give the same answer?
- `B2.html` — What do your friends always ask you for?
