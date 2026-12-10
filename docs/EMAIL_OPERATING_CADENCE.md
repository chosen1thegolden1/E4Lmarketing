# The E4L email week — the system

One rhythm, four sends a week per list, and a named owner for every day. Written
down because "we'll do it next week" is how a broadcast program dies.

**Agreed Sept 20, 2026.** Sends Monday / Wednesday / Friday / Sunday, both lists.
Claude writes and edits Tuesday. Chosen gives the GO. Abdullah loads Friday for the
week ahead. Nothing about that moves.

> **Update, Oct 7, 2026 (Chosen): Sammy is no longer in this loop. Daniel has taken Sammy's
> role.** Daniel is now the single router and watcher for **both** lists: the agency four
> (E4L Services) and the student four (Student). Nothing goes to Sammy any more: no GO
> DM, no Monday report, no Friday copy. Everywhere below that once said "Daniel and Sammy"
> now means Daniel alone.
>
> **Routine 3 (`trig_01M6zQLriHnZzHXgq3bD9EkC`) is stored in the Routines UI, not in this
> repo, and its prompt still names Sammy.** Until someone edits it there, any Wednesday or
> Thursday session must follow this document over its own prompt: send **one** DM to Daniel
> (`U0C0JE303KN`) holding both batches, and send nothing to Sammy (`U0C082R2RT3`).

---

## Standing direction: every batch matches the week of Dec 14 (Chosen, 2026-12-10)

*"The week of Dec 14 batch is amazing. Save a note so every future batch follows this type of
email: these subject lines, this length and this style."* The model is spelled out in
`.claude/skills/e4l-email-sharpener/references/model-batch.md`. In short: subjects are short
questions to the reader, previews carry a second beat, bodies run about 200–340 words in
one- or two-line paragraphs, with one true moment, one bold thesis, one concrete action, and a
soft offer at the end. **The writer matches it, and the editor checks against it.** (This
was style feedback, not a GO on the Dec 14 batch.)

## Standing direction: student subjects are about the reader (Chosen, 2026-11-22; replaces the Nov 6 student-subject rule)

Starts with the batch for the **week of Nov 30**, including the Black Friday Vault sends.
**Every student subject line and opening hook is about the reader, not about Chosen and not
about a tool.** Lead with their money, their time, their job, their holidays, their next
move. Chosen's story and the tools can still be *inside* the email. They don't lead.

**Why (same Readers list, about 2,000):**
| Week | Subjects | Opens |
|---|---|---|
| Nov 9, about the reader | "Your first client might be a taco truck", "I don't have a degree", "The holidays are coming. The money isn't.", "You haven't eaten yet" | **23–29%** |
| Nov 16, about Chosen or a tool | "I worked the gigs before any of this", "Type one paragraph. Get a website.", "This is what ONE client looks like" | **6–12%** |

This supersedes the Nov 6 line "student subjects lead with Chosen's gaming life." Gaming can
still frame the email, as long as the subject is about the reader ("Your gaming hours were the
training" passes; "I mastered Liu Kang before I mastered ads" would not).

## Standing direction: student emails go to the Readers list (from the week of Nov 16)

Sent to Abdullah 2026-11-06, with Chosen's OK. In the Students account, the weekly student
emails go to the **Readers** smart list only: anyone who opened or clicked an email in the
last 90 days (928 of 2,958 on Nov 5). Everyone else is on **Quiet** and gets one email a
month, which Claude picks. Nobody is removed. Both lists are refreshed every Friday before
loading. **Exception: Black Friday emails go to the whole list.** Hand-offs and Friday
updates say "Readers list" for the student four. Details: `docs/STUDENT_LIST_LANES.md`.

## Standing direction: what the results say to write (Chosen, 2026-11-06)

From Daniel's report for Nov 2–6 (`reports/email/2026-11-09/daniel-report-nov2-6.pdf`). Chosen:
*"Looks like the gaming subject matter and motivation does better than the news on
students AND I don't want NO more stuff on agency that speaks like an agency to these
potential CLIENTS."*

**Students: gaming and motivation, not news.**
- "I mastered Liu Kang before I mastered ads" opened at **19.7% on a Wednesday**. "Nobody was
  clapping when I moved to LA" got 17.9% the Sunday before. The news-pegged subjects got
  6–8%: "Zelda comes back Thursday" 8.3% (gaming, but pegged to news), Stripe Atlas 7.2%.
  That settles the subject-or-Sunday question: **it's the subject.**
- So student subjects are **Chosen's own gaming life and motivation**: "I," a real moment,
  a game or a grind. A news hook can sit in the body as garnish. It never leads the
  subject, gaming news included.

**Agency: talk like an owner to an owner, never like an agency.**
- The reader is a **potential client**, not a marketer. "Would you let AI pay your
  invoices?" (22.2%, the best agency email yet) is about *their* business and *their* money.
  "My first client never saw a pitch deck" and "Could a robot find your prices?" are about
  how agencies work or what agencies sell, and they came in lower.
- **Never** write about agencies, our clients, our process, pitch decks or "what we do."
  **No marketing jargon**: leads, funnel, CRM, SEO, AEO, "AI search visibility," pipeline,
  nurture, conversion, engagement, attribution, workflow, content strategy, omnichannel.
  Say what happens in their shop instead: "the phone rings at 7pm and nobody picks up," not
  "lead capture."
- The subject is a short, direct question or statement about the owner's business, money,
  time or customers. The CTA (the call, or the site) stays at the end and reads like a
  next step, not a pitch.
- The editor flags any agency email that reads like an agency talking about itself, in
  `EDITED.md` and the GO message.

## Standing direction: the energy every batch is written to (from the week of Nov 9)

Chosen, 2026-10-31, after reading the five possibility emails: *"These are great… they
should guide the point. No matter what product we drop for our student audience, these are
8/10 the energy we want to get them to take action… I expect to see the emails for the next
week reflect this energy. Agency ones use emotion and education to motivate the businesses,
and money making, lifestyle change and ease of use motivate the students."*

- **Student list: money making, lifestyle change, ease of use.** The bar is the five
  possibility emails in `docs/emails/STUDENT_POSSIBILITY_SERIES.md` (Chosen rated them 8/10
  for energy). Sprinkle possibility emails in among the book-subject, trending and sales
  emails, and let that energy guide every student email, whatever product it sells.
  Study notes: `.claude/skills/e4l-email-sharpener/references/possibility.md`.
- **Agency list: emotion and education.** Make the owner *feel* the cost (the lead dying
  at 7pm, the customer list nobody emails), then teach one thing they didn't know. Models:
  `docs/emails/AGENCY_NOT_YOUR_FAULT.md` and `docs/emails/AGENCY_EMAIL_YOUR_LIST.md`.
- **The writer** writes to this. **The editor** checks it. A student email that reads flat
  next to the five examples, or an agency email that informs without making the owner feel
  anything, gets flagged to Chosen in `EDITED.md` and the GO message, not passed quietly.
- The walls don't move for energy: no income promises to students, no invented facts, no
  fake deadlines.

## The week at a glance

Two clocks run at once. The **send clock** is this week's batch going out. The
**build clock** is next week's batch being made. They overlap on purpose — by the
time Monday's email lands, next Monday's is already being written.

| Day | Sends (8:00 AM PT) | Build — next week's batch | Owner |
|---|---|---|---|
| **Mon** | A1 agency · S1 student | Weekly performance report, 7:00 AM PT | Claude |
| **Tue 6:00 AM** | — | **Write** all eight plus two bench | Claude — routine 1 |
| **Tue 9:30 AM** | — | **Edit and format**, then a push notification to Chosen | Claude — routine 2 |
| **Tue → Wed** | — | Chosen reads them and replies **GO** in Slack | **Chosen** |
| **Wed / Thu 8:30 AM** | A2 · S2 *(Wed)* | On GO: out to Daniel, both batches in one DM | Claude — routine 3 |
| **Fri 6:30 AM** | A3 · S3 | Freshness re-check · Abdullah loads **next week** | Claude → **Abdullah** |
| **Sat** | — | — | — |
| **Sun** | A-SUN agency · S-SUN student | — | — |

Sunday is on the list because Sunday is when people decide to change. It is the
highest-sales day of the week and the shortest email of the week.

## Why the build runs a week ahead

Because a batch built the same week it sends can't survive one sick day. Running
seven days ahead means Chosen can be on calls all Wednesday, or Abdullah can lose a day,
and Monday still goes out. The buffer is the whole point — and it is what let this survive
losing the person who used to be the editor.

The cost is staleness: an email written Tuesday sends the following Monday, six
days later. The Monday agency email is the news one, so **Friday's step includes a
freshness re-check** — every dated claim gets re-verified before anything is
scheduled, and anything that died during the week gets pulled or swapped. A stale
fact in a cold email is worse than no email.

---

## The roles

Writing and editing are two different jobs and they now run as two different sessions.
That split is the point: a writer deep in an argument is not thinking about how the thing
scans on a phone, so a second pass with only that job does it properly.

**Zion has left the team.** He was the editor and the hand-off to Abdullah. The editor
seat is now a Claude session, and the hand-off is Daniel (who took over Sammy's role on Oct 7).

| Role | Who | When |
|---|---|---|
| **Writer** | Claude | Tuesday 6:00 AM |
| **Editor** | Claude, a separate session | Tuesday 9:30 AM |
| **Approver** | **Chosen** | Reads Tuesday, replies GO Wednesday |
| **Distributor** | Claude, on the GO | Wednesday or Thursday 8:30 AM |
| **Router** | Daniel (agency and student) | He passes it to Abdullah |
| **Loader** | Abdullah | Friday, for the week starting Monday |
| **Watcher** | Daniel on E4L Services and Student | Standing |

### Tuesday 6:00 AM — Claude writes
Runs the `e4l-email-sharpener` skill. Eight emails plus two bench. Each names its reader,
its angle, and the offer it sells. Every factual claim links to the primary source, never
an aggregator. Builds, commits, pushes. It messages nobody — the editor does that.

### Tuesday 9:30 AM — Claude edits
A separate session whose only job is `references/formatting.md`: typos, clumsy sentences,
**bold**, *italics*, emoji counts, and spacing. It may not touch a fact, a number, a
story, a link, a UTM tag or the greeting. It writes `EDITED.md` saying what it changed and
what it flagged, rebuilds, pushes, and publishes the rendered batch as a page.

If Tuesday's write never landed, the editor writes the batch itself rather than reporting
a gap. A missed week is the one outcome worth breaking role boundaries over.

### If Chosen can't see the emails

It has happened: the preview link and the sessions were both out of reach, and the batch
was invisible to the one person who has to approve it.

So every build also writes `docs/broadcasts/<Monday>/all-in-one.html` — one
self-contained page with every email inlined, no iframes and no sibling files. The QA
page needs its whole folder to render, which is why it only works as a published
artifact. This one is a single file: it can be sent straight into the conversation,
opened on a phone, or attached to anything.

**When Chosen says he can't see them, send that file rather than re-sending the link.**
A second copy of a link he already couldn't open is not an answer.

### Why the loop does not depend on git

Scheduled sessions in this environment have not been able to push. Three weeks of Routine
runs reported success while committing nothing: the writer did its work, hit a 403, and the
batch died with the container. That is a GitHub access problem and it is being fixed
separately — but the weekly loop must not wait on it, because a loop with a single point of
failure is what produced those three empty weeks.

**So the batch travels by artifact, and git is the archive.** Every scheduled session has
the Artifact tool; none of them reliably has push. Three hand-offs, each with a fallback:

| Hand-off | First choice | Fallback |
|---|---|---|
| Writer → Editor | the branch | a page titled `E4L batch handoff — week of <Monday>`, holding the markdown in a `<pre>` |
| Editor → Chosen | — | the preview page, titled `E4L Broadcast — week of <Monday>` |
| Editor → Wednesday | `PREVIEW.txt` in the repo | that same preview page, found by title |

Those titles are load-bearing. A session that cannot pull finds the previous step's output by
listing artifacts and matching the title exactly, so changing the wording breaks the chain.

Every session still commits and pushes at the end. A 403 there is expected, is recorded, and
is never worked around: no force push, no pushing to another branch, no opening a pull
request. When GitHub access is fixed, the archive fills back in on its own and nothing else
has to change.

**The double-send guard moved too.** `DISTRIBUTED.txt` cannot be trusted when pushes fail, so
Wednesday's session checks its own Slack history with Daniel before sending. If
he already has this week's batch, it stops.

### How the preview link travels
The editor publishes the rendered batch as a private page and writes that URL into
`docs/broadcasts/<Monday>/PREVIEW.txt`, one line, nothing else. That file is the only way
Wednesday's session knows the link, because it runs in a fresh container that never saw the
publish. No `PREVIEW.txt` means Daniel gets a GitHub path instead of something
they can read on a phone.

### Tuesday → Wednesday — Chosen approves
The editor sends a **push notification** and a Slack DM with the page link and the eight
subject lines. Nothing moves until Chosen replies.

- **`GO`** (or approved / send it / 👍 / ✅) means distribute.
- **Anything substantive** is notes. Claude applies them, rebuilds, and asks again.
- **Silence is not approval.** Chosen asked to be the gate here, so waiting is the correct
  behavior, not a failure. This is the one step in the whole system that blocks.

### Wednesday or Thursday 8:30 AM — out to Daniel

**It checks every six hours from Wednesday through Sunday, UTC.** Cron days are UTC, so a
schedule that stops at UTC Friday stops at 5 PM Pacific Friday. Chosen's GO for the week of
Nov 2 came at 3:20 PM Pacific Friday Oct 30, four hours after the last firing, and the next
one was scheduled for the following Wednesday. Same failure as Sept 30 and Oct 15. Saturday
and Sunday UTC are now on the schedule, so a weekend GO still gets out before Monday's 8 AM
send. Most of those firings find nothing to do, which is fine.
On the GO, Claude writes `APPROVED.txt` with Chosen's exact words, then sends **one DM to
Daniel** holding both batches, the agency four and the student four, in two clearly
labelled sections with the preview link. Daniel owns both sides now, so there is nothing
to split. Nothing goes to Sammy.

The DM carries the **edited, final** batch, sorted into two sections, **Agency** first and
**Student** second. Each section lists its four emails with send date, subject line, and
what the email sells (the call, or the book), plus the preview link. Only the edited
version goes out, never the writer's draft.

It says plainly: these are final, and get them to Abdullah for Friday's load. Then `DISTRIBUTED.txt` is written so a second firing can't send it twice.

It fires Wednesday **and** Thursday because a Routine cannot sit and wait overnight for a
reply. Thursday is the retry, not a second batch.

### Friday 6:30 AM — Abdullah loads next week
Claude re-verifies every dated claim first, then sends Abdullah his Friday update with
**the email load as item 1**: "load and schedule the broadcast emails for the week of
<Monday>." The week is named explicitly so there is never doubt about which batch.

Abdullah gets the links whether or not Daniel already sent them. A duplicate
link costs nothing; a lost batch costs the week.

> **Abdullah loads both lists: the agency four in E4L Services and the student four in
> Student.** Chosen, 2026-10-31: "Abdullah is allowed in… we've done it 4 weeks in a row
> now." His brief carries this as a stated exception. He's in Student to load
> broadcasts, and anything else there he asks about first.

### Daniel — second pair of eyes on both sub-accounts
**Daniel covers E4L Services and Student** (he already has access to the Student
sub-account, and took over Sammy's role on Oct 7). There is no sub-account called "School"; the name is Student. Not just email: everything that runs inside those sub-accounts, and email is one
of the things running inside them.

Email reaches him twice a week:

1. **On the GO:** both fours, final, to route to Abdullah.
2. **Monday:** the performance report — sends, clicks, form submissions, bookings,
   pipeline movement, and what changed from last week.

They get told what each email **sells**, not just its subject line. When a booking or a
book order lands, they have to be able to say which email drove it. The UTM tags let the
report attribute it; the person reading the report still needs to know that Wednesday's
student email was selling the book and Wednesday's agency email was selling the call.
Without that, the numbers are trivia.

### Where Daniel is headed
Right now he routes and he watches. **After a couple of rounds, the format-and-link check
moves to him**, inside each sub-account he now owns: the agency four in E4L Services,
the student four in Student.

Checking that a link opens and a merge tag renders belongs to whoever owns the account it
runs in, because they're the one who'll see it break. Judging whether a sentence lands is
a different skill, and that stays with the editor pass.

The handover is ready when he has received the batch twice, caught at least one real
problem, and can open each sub-account's email builder without being walked through it.
Until then nothing waits on his sign-off.

## When somebody misses

The batch ships anyway. That is the rule everything else bends around.

| Missed | What happens |
|---|---|
| Tuesday's write doesn't land | The 9:30 editor session writes the batch itself and tells Chosen it covered. |
| Chosen doesn't reply GO | Nothing is distributed. One nudge Wednesday, one Thursday, then it waits. This step is allowed to block — it's the only one. |
| Chosen leaves notes instead | Claude applies them, rebuilds, and asks again. No distribution on a firing where the copy just changed. |
| Daniel doesn't route it | Friday's update goes to Abdullah with the links anyway, and Chosen is told it went around him. |
| Nothing is scheduled by Friday 5 PM | Claude checks GHL Friday evening and escalates to Chosen. A Monday with nothing queued is the one real failure. |
| A dated claim died during the week | Friday's re-check pulls that email and its bench replacement goes instead. That's what the bench is for. |

## Standing rules

**An email Chosen asks for goes in `docs/EMAIL_QUEUE.md` with a target week, the same day he
asks for it.** Not in a chat message, not in somebody's head. The Tuesday writer reads that
file before it picks a single angle, and places anything due that week. A row with an unmet
gate — a missing URL, an unconfirmed price — does not ship: the writer writes the batch
without it, says so, and asks him again. It never invents the missing thing to make the
email work.


- **Send from** `chosen@mail.e4lmarketingdemos.com`. Never gsgagency.com. Not once.
- **Agency opens "Hey [First Name]," — student opens "Yo [First Name],"** The builder
  fails the batch if this is wrong.
- **Every link carries UTMs.** No UTMs means the Monday report can't see which email
  made the sale, which means the whole measurement loop is decoration. The builder
  fails the batch on a bare link.
- **Agency copy never crosses to the student list**, and the reverse. The builder
  fails the batch if `utm_medium` doesn't match the side.
- **Never invent a fact, a number, or a story.** Chosen's moments come from Chosen.
- **The bench is real.** Two extra emails a week, written and ready, so a pulled
  email never means a skipped send.

## Dates and daylight saving

All times above are Pacific. The Routines that fire these steps are set in UTC
against Pacific Daylight Time. **Pacific goes back to standard time on Nov 1, 2026** —
on that date every cron below needs +1 hour or the whole week drifts an hour early.

| Step | Routine ID | Cron (UTC) | Pacific |
|---|---|---|---|
| Monday report | `trig_01VBcd6sX3PjEeBthvAa32x5` | `0 14 * * 1` | 7:00 AM Mon |
| **1. Write** | `trig_01Cmnf478rsjFXzSLVLBGY1P` | `0 13 * * 2` | 6:00 AM Tue |
| **2. Edit + your check** | `trig_01QTNr9k6H9QLzeej6kw5GvM` | `30 16 * * 2` | 9:30 AM Tue |
| **3. Your GO → Daniel** | `trig_01M6zQLriHnZzHXgq3bD9EkC` | `34 */6 * * 0,3,4,5,6` | Every 6 hours, Wed through Sun (UTC days) |
| Friday: Abdullah loads | `trig_018LEeke4LN4WWr485s212GV` | `30 13 * * 5` | 6:30 AM Fri |
| Friday evening: is it queued? | `trig_01SakWNdDC5732ZhhxV5xTz7` | `30 0 * * 6` | 5:30 PM Fri |

Retired with Zion's departure: the Wednesday editor nudge and the Thursday greenlight
routine. Approval now happens on Chosen's own reply rather than on a clock, so routine 3
absorbed both.


### These Routines have no connectors attached

Connectors can't be attached to a Routine from inside a session — the platform
refuses it. Every Routine above was created without Slack or Google Drive, which
means **none of them can send a DM or make a doc until someone opens each one in the
claude.ai Routines UI and attaches Slack (and Google Drive on the Tuesday one).**

Until that happens the system half-runs: Tuesday still writes and pushes the batch,
Friday still re-verifies the claims and pushes, and the results land in the push
notification instead of in anyone's Slack. The writing survives. The hand-off doesn't.
That is the single highest-value ten minutes of clicking in this whole setup.

The Monday report Routine has the same gap, and has had it since Sept 17.

## Where things live

| Thing | Path |
|---|---|
| Emails Chosen has asked for, and their target weeks | `docs/EMAIL_QUEUE.md` |
| The week's copy | `docs/BROADCAST_WEEK_<Monday>.md` |
| Paste-ready HTML, schedule, QA page | `docs/broadcasts/<Monday>/` |
| The builder | `scripts/build-emails.js` |
| The voice, audiences, frameworks | `.claude/skills/e4l-email-sharpener/` |
| The editor's rulebook | `.claude/skills/e4l-email-sharpener/references/formatting.md` |
| Weekly reports | `reports/email/<Monday>/` |
| Per-week state | `docs/broadcasts/<Monday>/` — `PREVIEW.txt`, `EDITED.md`, `APPROVED.txt`, `DISTRIBUTED.txt` |
| Week of Sept 21 preview | https://claude.ai/artifact/RtK5yZCQ34N5ZzfQLJ2nuj |
| Who gets the report | `reports/email/RECIPIENTS.json` |

---

## Settled — Abdullah loads the student side too

This used to be an open question, because Abdullah's brief said to stay out of the
Student sub-account. **Chosen settled it on 2026-10-31:** Abdullah is allowed in to
load the student broadcasts, and had already done it four weeks running. The brief now
carries that as a stated exception rather than having it quietly ignored. The Friday
routine sends Abdullah all eight emails, and nobody needs to flag the student four as
unassigned any more.
