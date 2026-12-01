# Send schedule — week of 2026-12-07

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
| 2026-12-07 | Monday | agency | `A1.html` | Who's bringing you up at dinner this month? | It's how two out of three people pick a small business. It isn't your ads. | Game Plan Call (agency front end) |
| 2026-12-07 | Monday | student | `S1.html` | Your gaming hours were the training | Now build the game. And put a business inside it. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-09 | Wednesday | agency | `A2.html` | Who stopped coming in this year? | They didn't leave mad. Nobody asked them back. | Game Plan Call (agency front end) |
| 2026-12-09 | Wednesday | student | `S2.html` | You don't need a laptop to start | The thing in your hand right now is enough for the first one. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-11 | Friday | agency | `A3.html` | What actually made you money this year? | Not what kept you busy. Twenty minutes and a legal pad. | Game Plan Call (agency front end) |
| 2026-12-11 | Friday | student | `S3.html` | Somebody at your holiday party runs a business | Your uncle. Your mom's friend. Ask them one question. | From Xbox to Executive (book, free + $9.95 shipping) |
| 2026-12-13 | Sunday | agency | `A-SUN.html` | When did you last take a whole Sunday off? | Not "off, but checking the phone." Off. | Game Plan Call (agency front end) |
| 2026-12-13 | Sunday | student | `S-SUN.html` | You took one L. That's not the end of the game. | Nobody uninstalls after one lost round. So why'd you quit this? | From Xbox to Executive (book, free + $9.95 shipping) |

## Load checklist — tick each one

- [ ] Paste each file's HTML into the GHL email builder (source/code view), one campaign per row.
- [ ] Subject and preview text copied exactly from the table above.
- [ ] Sending address is chosen@mail.e4lmarketingdemos.com.
- [ ] Schedule each at its time: 8:00 AM Pacific on the send date, unless the Day column gives another time.
- [ ] Test send to yourself: first name renders, unsubscribe works, every link opens.
- [ ] Agency rows go to the agency list, student rows to the student list. Never crossed.
- [ ] **`S1.html` has an image.** Upload `coffee-spin-game.jpg` (it's in this folder) to GHL Media, then replace the image's `src` with the GHL URL. Left as is, it shows in the preview and arrives **blank** in a real inbox.

## Bench — not scheduled

- `B1.html` — What happens to your business when you get the flu?
- `B2.html` — How many hours have you put into Vice City?
