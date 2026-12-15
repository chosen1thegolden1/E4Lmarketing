# Send schedule — week of 2026-12-21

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
| 2026-12-21 | Monday | agency | `A1.html` | If Google calls your shop, who picks up? | Google Maps can now phone around for a 4 p.m. appointment. | Game Plan Call (agency front end) |
| 2026-12-21 | Monday | student | `S1.html` | Not into businesses? Cool. Help an artist. | Rappers, streamers, painters. They need this more than the pizza shop does. | From Xbox to Executive (ebook, $9.95) |
| 2026-12-23 | Wednesday | agency | `A2.html` | How many calls did you miss this year? | Three numbers on a napkin. Ten minutes. Before Thursday. | Game Plan Call (agency front end) |
| 2026-12-23 | Wednesday | student | `S2.html` | What are you gonna say at dinner? | Somebody's going to ask what you're doing now. Have one sentence ready. | From Xbox to Executive (ebook, $9.95) |
| 2026-12-27 | Sunday | agency | `A-SUN.html` | When did you last ask for a review? | When shoppers pick a small business, friends come first. Reviews come second. | Game Plan Call (agency front end) |
| 2026-12-27 | Sunday | student | `S-SUN.html` | How many times did that boss beat you? | Thirty? Now count how many times you tried the real thing. | From Xbox to Executive (ebook, $9.95) |

## Load checklist — tick each one

- [ ] Paste each file's HTML into the GHL email builder (source/code view), one campaign per row.
- [ ] Subject and preview text copied exactly from the table above.
- [ ] Sending address is chosen@mail.e4lmarketingdemos.com.
- [ ] Schedule each at its time: 8:00 AM Pacific on the send date, unless the Day column gives another time.
- [ ] Test send to yourself: first name renders, unsubscribe works, every link opens.
- [ ] Agency rows go to the agency list, student rows to the student list. Never crossed.
- [ ] **`S1.html` has an image.** Upload `night-shift-cover.jpg` (it's in this folder) to GHL Media, then replace the image's `src` with the GHL URL. Left as is, it shows in the preview and arrives **blank** in a real inbox.

## Bench — not scheduled

- `B1.html` — Who answers your messages at 9pm?
- `B2.html` — Does your job feel pointless right now?
