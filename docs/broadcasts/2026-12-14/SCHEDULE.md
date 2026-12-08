# Send schedule — week of 2026-12-14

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
| 2026-12-14 | Monday | agency | `A1.html` | Ask ChatGPT who to hire. Is it you? | On Cyber Monday, the shoppers AI sent bought 72% more often. | Game Plan Call (agency front end) |
| 2026-12-14 | Monday | student | `S1.html` | No camera. No actors. Still a video ad. | Our mascot was made with AI. So can their next ad. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-16 | Wednesday | agency | `A2.html` | What do you say after "that's too expensive"? | Most owners drop the price. Here's what to say instead. | Game Plan Call (agency front end) |
| 2026-12-16 | Wednesday | student | `S2.html` | What's the farthest you ever went for a game? | At 16 I went to the wrong state for one. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-18 | Friday | agency | `A3.html` | Closing for the holidays? Fix this before you lock up. | Somebody's calling you on December 26. What do they hear? | Game Plan Call (agency front end) |
| 2026-12-18 | Friday | student | `S3.html` | What's your job paying for? | At 16, mine paid for Xbox Live. Be honest about yours. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-20 | Sunday | agency | `A-SUN.html` | Remember your first customer? | The one who said yes before anybody else did. | Game Plan Call (agency front end) |
| 2026-12-20 | Sunday | student | `S-SUN.html` | Where will you be this time next year? | Same couch, same job? Or one client in? | From Xbox to Executive (book, free + $9.95 shipping) |

## Load checklist — tick each one

- [ ] Paste each file's HTML into the GHL email builder (source/code view), one campaign per row.
- [ ] Subject and preview text copied exactly from the table above.
- [ ] Sending address is chosen@mail.e4lmarketingdemos.com.
- [ ] Schedule each at its time: 8:00 AM Pacific on the send date, unless the Day column gives another time.
- [ ] Test send to yourself: first name renders, unsubscribe works, every link opens.
- [ ] Agency rows go to the agency list, student rows to the student list. Never crossed.

## Bench — not scheduled

- `B1.html` — Have you ever tried to book yourself on your phone?
- `B2.html` — Ever talked crazy online, then met the person?
