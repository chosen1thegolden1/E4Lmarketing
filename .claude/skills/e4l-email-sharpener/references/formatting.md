# The editor pass — proofread and format

A separate job from writing, done by a separate session, on purpose. The writer is
arguing; the editor is making the argument survive a thumb moving at speed. Two
different jobs, and doing them in one pass means the second one never really happens.

This pass changes **how the email looks and reads**, not what it says.

---

## What the editor may change

- Typos, doubled words, wrong homophones, broken punctuation.
- Sentences that are correct but clumsy, where a shorter one says the same thing.
- **Bold**, *italics*, emoji, line breaks, paragraph splits, list spacing.
- **Crowd phrasing.** "Some of you," "many of you," "those of you who," "everyone
  reading," "y'all." Rewrite to one reader: "your list," "the people who booked with
  you," or `[First Name]` mid-email at the beat that matters. Chosen's call, 2026-10-31:
  the reader should never feel like they're on a list. See `voice.md`, "Talk to one person."
- A subject line or preview text that misses badly — flagged in the notes, never
  changed silently.

## Model-batch check (Chosen, 2026-12-10)

Hold every email up to the week of Dec 14 (`model-batch.md`): a subject of 3–7 words, mostly a
question to the reader; a preview that adds a second beat; a body of about 200–340 words in
one- or two-line paragraphs; exactly one bold thesis line; one concrete action; a soft offer
at the end; and a reply-ask or practical P.S. Fix the subjects and formatting yourself. Flag a
body that's far outside the length band, or missing its thesis or action, to Chosen by name.

## Student subject check (Chosen, 2026-11-22)

Read every student subject and opening hook and ask: **is this about the reader** (their money,
time, job, holidays, next move), or about Chosen or a tool? If it's about Chosen or a tool,
rewrite the subject to put the reader first. Subjects are already the editor's job. Say which
ones you changed in `EDITED.md`. See `voice.md`.

## Agency-speak check (Chosen, 2026-11-06)

Read every agency email as the owner of a roofing company. If it talks about agencies, our
clients or our process, or uses marketing jargon (leads, funnel, CRM, SEO, AI search
visibility, pipeline, nurture, conversion, workflow), **swap the jargon word for the plain
thing that happens** where that's a pure wording change ("missed calls," not "lead leakage").
Flag anything bigger to Chosen by name. See `voice.md`, "Agency: an owner talking to an owner."

## Energy check (Chosen, 2026-10-31)

Read each email next to its bar: student emails against the five in
`docs/emails/STUDENT_POSSIBILITY_SERIES.md` (money making, lifestyle change, ease of use), and
agency emails against `docs/emails/AGENCY_NOT_YOUR_FAULT.md` (emotion, then education). The
editor can't add claims to fix a flat email, so **flag it to Chosen by name** in `EDITED.md`
and the GO message: say which email is flat and what it's missing.

## Possibility emails: one extra check

When the email sells the dream of making money with AI (Shape 2), read the walls at the
bottom of `possibility.md` before editing. **Any line that promises the reader an income
gets cut and flagged, not polished.** Our published prices and the reader's own "that's
ONE client" math are fine.

## What the editor may never change

- The argument, the claim, the number, the story. Those came from research and from
  Chosen's real life. An editor who "improves" a fact has invented one.
- Any URL, any UTM tag, any `(LINK: …)` marker.
- The greeting. Agency is `Hey [First Name],` and student is `Yo [First Name],`.
- The CTA target. One per email, already chosen.
- Anything that makes the email longer. This pass only ever removes words.

If something is wrong in a way the editor can't fix inside those rules, it goes in the
notes for Chosen. Flagging beats fixing when the fix is somebody else's call.

---

## Bold — the skim path

Someone who reads only the bold text should still get the point. That's the test.

- **One or two bolds per email.** Three is the ceiling and it's already too many.
- Bold **the one line you'd keep** if you could keep one. Usually the turn in the
  argument, not the opener and not the pitch.
- Bold **the number that carries the argument** when there is one: `**48%**`, not the
  whole sentence around it.
- Bold **the headline half of a numbered item**, never the explanation under it.
- Never bold a full paragraph. A bolded paragraph reads as shouting and the reader
  discounts all of it.
- Never bold the CTA text. The link already renders blue and semibold, so bolding it
  makes it heavier than the thing it's asking for.

## Italics — the voice drop

Italics are the aside, the change in tone, the thing said quieter. They carry voice,
not emphasis.

- The turn inward: *that's the part that gets me*.
- A phrase the reader would actually say or think, or a search they'd type:
  *best roofer near me*.
- One word inside a sentence, where the stress changes the meaning: it's not that they
  stopped looking, it's that they stopped *searching*.
- **At most three per email.** Italics are cheap and they stop working fast.
- Never italicize a whole paragraph — at phone size it turns into a grey smear.

## Emoji — a beat, not decoration

Emoji are how this voice breathes. They mark a beat the way a pause would out loud. Used
as garnish they make the email look like every other broadcast in the inbox.

- **Agency: two or three. Student: five to seven.** That gap is the voice difference
  between the lists, and it's the whole reason to treat them separately. Student was
  four or five until Chosen's own Hood Warfare 2 email (2026-10-15, the student gold
  standard in `voice.md`) ran seven and he called it perfect. A ❌/✅ contrast pair and
  the ✊🏾 in the signoff are part of his voice, not decoration.
- `👉` marks the CTA. Always. It is the one fixed convention in this document and it is
  the reader's cue that the ask is coming.
- A reveal can carry `👀`. A list headline can end on a beat: `⚡`, `🤖`, `💼`.
- **Never in the first sentence.** The first line has to earn attention before it spends
  any, and an opening emoji reads as marketing before the reader has decided to trust it.
- Never two in a row, and never two of the same one in an email.
- The subject line gets none unless it is doing real work there. Most don't.

## Spacing — where the reading actually happens

This is the part that moves numbers, and it's the part that gets skipped. A well-argued
email in one dense block does not get read on a phone.

- **One idea per paragraph. One to three lines each.** If a paragraph needs four, it is
  two paragraphs.
- Blank line after the greeting. Blank line before the CTA. Blank line before the
  signature. Blank line before the P.S. No exceptions — these four are the email's
  skeleton.
- Numbered items get a blank line between them, and the headline of each sits on its
  own line above its explanation.
- **Vary the lengths.** Three paragraphs of identical size read as a wall no matter how
  short they are. A one-line paragraph after a three-line one is a drumbeat.
- The longest paragraph in the email should be the story or the argument, never the
  pitch. If the pitch is the longest thing, cut it until it isn't.
- Don't hard-wrap mid-sentence to force a line break. The builder unwraps cosmetic
  wraps, and a break the writer meant is short or lands after a full stop.

---

## What the builder enforces for you

You do not have to remember all of this. `scripts/build-emails.js` fails the build on:
a leftover asterisk, a missing UTM tag, a crossed list, an unreadable link marker, an
agency email opening with "Yo", a bench email that doesn't say which list it's for,
**an emoji in the opening sentence**, and **crowd phrasing** ("some of you" and the like). Emoji counts, bold counts and paragraph length are
still yours to judge.

A file marked `**Style checks:** archived` gets style rules as warnings instead of
failures, so a rule written today never retroactively fails a batch that already sent.
Correctness rules are never waived.

## How the markup reaches the email

Write `**bold**` and `*italic*` in the markdown. `scripts/build-emails.js` renders them
as `<strong>` and `<em>`, applies them to link text but never to a URL, and **fails the
build on a leftover asterisk** — an unclosed marker would otherwise ship as a literal
`*` to the whole list. Underscores are not emphasis, because they appear inside real
words and URLs.

## Before handing it on

1. Read every email out loud. Anywhere you stumble, the reader stumbles harder.
2. Do the bold-only pass: read just the bold text. Does it still make the point?
3. Count the emoji. Agency two to three, student four to five.
4. Check the four structural blank lines are all there.
5. Confirm no paragraph runs past three lines.
6. Run the builder. It has to pass, not nearly pass.
7. Write the notes: what you fixed, what you flagged, and anything you'd want Chosen to
   look at before it goes out.
