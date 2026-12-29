# Send schedule — week of 2027-01-04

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
| 2027-01-04 | Monday | agency | `A1.html` | Who told ChatGPT about your shop? | It can describe your business whether you showed up or not. | Game Plan Call (agency front end) |
| 2027-01-04 | Monday | student | `S1.html` | Not into businesses? Cool. Help an artist. | Rappers, streamers, painters. They need this more than the pizza shop does. | From Xbox to Executive (ebook, $9.95) |
| 2027-01-06 | Wednesday | agency | `A2.html` | Are you ready to level up in 2027? | Well, read this closely… | E4L Agency website (Scorecard + Game Plan Call live there) |
| 2027-01-06 | Wednesday | student | `S2.html` | Know something your barber doesn't? | Ask ChatGPT about their shop tonight. It could be your first way in. | From Xbox to Executive (ebook, $9.95) |
| 2027-01-08 | Friday | agency | `A3.html` | What happens after they pay you? | Most shops go quiet. That's when the second sale walks. | Game Plan Call (agency front end) |
| 2027-01-08 | Friday | student | `S3.html` | Did you quit yet? | This Friday has a nickname. It isn't a nice one. | From Xbox to Executive (ebook, $9.95) |
| 2027-01-10 | Sunday | agency | `A-SUN.html` | What year is your price from? | Everything else went up. Did you? | Game Plan Call (agency front end) |
| 2027-01-10 | Sunday | student | `S-SUN.html` | Already dreading Monday? | You're off. Your stomach didn't get the memo. | From Xbox to Executive (ebook, $9.95) |

## Load checklist — tick each one

- [ ] Paste each file's HTML into the GHL email builder (source/code view), one campaign per row.
- [ ] Subject and preview text copied exactly from the table above.
- [ ] Sending address is chosen@mail.e4lmarketingdemos.com.
- [ ] Schedule each at its time: 8:00 AM Pacific on the send date, unless the Day column gives another time.
- [ ] Test send to yourself: first name renders, unsubscribe works, every link opens.
- [ ] Agency rows go to the agency list, student rows to the student list. Never crossed.
- [ ] **`S1.html` has an image.** Upload `night-shift-cover.jpg` (it's in this folder) to GHL Media, then replace the image's `src` with the GHL URL. Left as is, it shows in the preview and arrives **blank** in a real inbox.

## Bench — not scheduled

- `B1.html` — Who called while you were closed?
- `B2.html` — What do your friends always ask you for?
