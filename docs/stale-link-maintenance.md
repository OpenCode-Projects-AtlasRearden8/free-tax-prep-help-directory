# Stale-link maintenance checklist

A free tax directory is only useful if the links, phone numbers, income limits, and eligibility rules are still true. Tax programs change every year. A page that was accurate in February can be misleading by June, and a link that worked last season can be dead by the next January.

This checklist is the routine for keeping the directory honest. It is written for the person maintaining this repository, not for a taxpayer looking for help. If you are looking for help, start at [the directory](../index.html#directory).

## Why stale links are worse than no links

A dead link is annoying. A stale link is dangerous. Someone may drive to a closed site, call a disconnected number, or rely on an income limit that no longer exists. In tax prep, a wasted trip can mean a missed refund or a missed deadline.

The goal is not to guarantee that every fact is permanent. The goal is to make the last-verified date visible, check the highest-risk facts on a schedule, and fix problems before they hurt someone.

## The quarterly routine

Do a light review four times a year. Put the dates on your calendar.

### January: pre-season check

This is the most important pass. Tax season is about to start, and programs are publishing new limits and hours.

- Open every official link in `data/resources.json`
- Confirm the program still exists and the URL resolves
- Check the current filing-season income limits
- Check the phone numbers
- Check whether the program is accepting appointments or returns
- Check the languages listed for each program
- Update `lastVerified` on every entry you touch
- Run `npm run check` and fix any failures

### April: mid-season check

Sites fill up and hours change during the busiest weeks.

- Confirm appointment links still work
- Check for "closed for the season" notices
- Verify that phone numbers are answered or have current voicemail instructions
- Check whether any program has changed its scope or income limit mid-season
- Update the affected entries and the review note

### July: post-season check

This is a good time to catch pages that disappear after April.

- Check for redirects to generic home pages
- Confirm the program's off-season contact information
- Note any program that closed permanently
- Remove or replace dead entries
- Check whether the state vendor list changed
- Update the review note if the directory now describes a completed season

### October: next-season prep

The next filing season is closer than it feels.

- Check for early announcements about next year's Free File partners
- Check for IRS news releases about VITA, TCE, or Free File
- Check for state revenue department updates
- Review the previous year's problem entries
- Plan the January deep clean
- Run the full test suite

## What to check on every entry

For each resource, verify these fields:

- **Name:** Is the program still called this?
- **URL:** Does it load the official program page, not a marketing page or a generic home page?
- **Phone:** Is the number current and connected to the program?
- **Income limit:** Is the number for the current filing season, and is it labeled with the tax year?
- **Eligibility:** Did the program change its scope, age rules, or geographic limits?
- **Languages:** Did the program add or remove language support?
- **What to bring:** Did the document list change?
- **Notes:** Is the advice still accurate?
- **Last verified:** Did you actually check it, or did you only open the page?

Do not update `lastVerified` just because you ran the build. Update it when you have checked the source.

## How to update the data file

All resource entries live in `data/resources.json`. The build script reads that file and generates `index.html`, `resources.md`, and `checklist.html`.

To update an entry:

1. Open `data/resources.json`.
2. Find the resource by its `id`.
3. Change the field that is out of date.
4. Update `lastVerified` to the date you checked the official source.
5. If the change affects the overall review, update `meta.lastReviewed`, `meta.reviewNote`, and `meta.seasonStatus`.
6. Run `npm run build`.
7. Run `npm test`.
8. Review the generated files in a browser before committing.

The build script validates the data structure and refuses to build if a required field is missing or if a resource has fewer than three what-to-bring items. That is intentional. A half-filled entry is worse than a missing one.

## How to check links without a network test

The test suite runs offline. It checks that local links resolve, that required fields exist, and that generated HTML contains the expected content. It does not fetch external websites, because network tests are slow, flaky, and not appropriate for an offline build.

That means external links need a manual check. Use this routine:

1. Open each official URL in a browser.
2. Confirm the page title and content match the program.
3. If the link redirects, note the final URL and update the data if the redirect is permanent.
4. If the link is dead, search for the program's new official page.
5. If the program no longer exists, remove the entry or replace it with a current program.
6. Do not replace an official link with a news article, a blog, or a commercial aggregator unless no official page exists and the note says so.

For phone numbers, call them during business hours. A number that rings forever is not verified.

## Severity levels

Not every problem needs the same response.

**Critical:** A program closed, a phone number is disconnected, or an income limit is wrong in a way that would send someone to the wrong program. Fix immediately and update the review note.

**High:** A link redirects to a generic page, an appointment link is broken, or a language claim is no longer supported. Fix within a week.

**Medium:** A page layout changed but the content is still accurate, or a phone menu changed. Fix in the next quarterly pass.

**Low:** A typo, a stale example, or a minor wording issue. Fix when you are already editing the entry.

## Annual deep clean

Once a year, before the January pass, do a deeper review:

- Read every guide end to end
- Check that the guides still match the data file
- Check that the printable checklist still covers the documents programs ask for
- Check that the README commands still work on a clean machine
- Check that the license and credit lines are correct
- Check that no personal data, secrets, or API keys were added
- Check that no analytics, trackers, or external scripts were added
- Check the git history for accidental commits
- Run the full test suite and record the result in `STATUS.md`

## What to do when a program closes

Programs do close, merge, or change names. When that happens:

1. Confirm the closure with an official source.
2. Remove the entry from `data/resources.json` or replace it with the successor program.
3. Update any guide that mentions the old program.
4. Update the printable checklist if it referenced the old program.
5. Add a note in `STATUS.md` under known gaps or recent changes.
6. Run the build and tests.
7. Commit with a plain message that explains the change.

Do not leave a dead entry in the directory with a note that says "check back later." That is the kind of stale content this checklist exists to prevent.

## Verification commands

From the repository root:

```bash
npm run build
npm test
npm run check
```

`npm run check` builds the site and then runs the test suite. It should pass offline with no network access.

To view the site locally:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Stop the server with `Ctrl+C`.

## Record keeping

Keep a short maintenance log in your own notes, not in the public directory. Record the date, the entries checked, the changes made, and any unresolved problems. The `lastVerified` field is the public record; the log is for you.

If you make a substantive change, update `STATUS.md` so the next maintainer knows what changed and what still needs attention.

## Keeping this page honest

This checklist was last reviewed on 2026-12-04. If the build or test commands change, update this page and the [README](../README.md) together. If a link in this page is broken, fix it before you fix anything else.

This guide is for maintainers and is not tax advice.
