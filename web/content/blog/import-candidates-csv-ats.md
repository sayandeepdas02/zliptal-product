---
title: 'How to import candidates into an ATS from a CSV: a step-by-step checklist'
metaTitle: 'How to import candidates into an ATS (CSV)'
description: 'How to import candidates into an ATS from a CSV: the columns to include, how to clean the file, map fields, test a batch and handle resumes and consent.'
date: '2026-12-21'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'import candidates into an ats'
  - 'import candidates csv ats'
  - 'bulk upload candidates to ats'
  - 'csv import applicant tracking system'
takeaways:
  - 'To import candidates into an ATS from a CSV: clean the file, map each column to an ATS field, import a small test batch, check it, then import the rest.'
  - 'A CSV carries text fields only. Resumes and other files usually need a separate upload, such as emailed resumes or a ZIP, so decide how you will attach them before you start.'
  - 'Import candidates who are still in process first, one to two days before go-live, and import historical candidates after go-live. This is the approach Ashby recommends in its own migration guide.'
  - 'Check consent and retention before you import old candidates. In the EU and UK, candidates who applied years ago may no longer be covered by your original basis for holding their data.'
---

To import candidates into an ATS from a CSV, prepare a clean spreadsheet with one row per candidate, upload it through the ATS's import tool, map each column to a field, run a small test batch, check the results, and only then import the rest. The step that goes wrong most often is the first one: cleaning the file.

This guide gives the checklist, the columns to include, how to handle resumes and consent, and the errors that cause failed imports. It applies to any ATS with a CSV importer, including Gem, Manatal, Bullhorn and Ashby. We make Zliptal, and we say plainly below that it does not yet have a self-serve import.

## How do you import candidates into an ATS without breaking it?

Pick the people to move, clean the file, map the columns, test a small batch and check the counts before the full run. The sections below take each step in order, starting with what the file should contain.

## What should a candidate CSV file contain?

Most importers want one row per candidate and one column per field. A practical starting set:

| Column | Example | Notes |
|---|---|---|
| First name, last name | Ada, Lovelace | Keep them in separate columns |
| Email | ada@example.com | The usual duplicate check, so make it unique |
| Phone | +44 20 7946 0000 | Include the country code |
| Job | Backend Engineer | Must match a job that exists in the ATS |
| Stage | Interview | Must match a stage in the destination job |
| Source | Referral | Keep your source names consistent |
| Tags | python; remote | Use one separator and keep tags short |
| Applied date | 2026-03-14 | Use one date format throughout |
| Notes | Strong systems design | Plain text only |
| Resume link | A file reference, not the file itself | See the resumes section below |

Each ATS has its own template. Ashby, for example, publishes a Candidate Import Template and says a CSV can carry name, contact details, job, stage, source, tags and custom fields. Download your ATS's template and match its headers exactly, because importers often reject files with unknown column names.

## Step 1: Decide what to import, and in what order

Do not import everything at once. Ashby's own guide recommends two phases:

1. **Active candidates first.** Import people who are still in process one to two days before go-live. Set up the destination jobs and stages first, then check that each person is in the right job and stage before your team starts working.
2. **Historical candidates after go-live.** Import past candidates once the team is working in the new system. Historical imports are best for search and context, not for full historical reporting, since most past activity cannot be backdated.

Ask what you will use the old records for. Sourcing from a talent pool is a good reason. Keeping records nobody will open is not.

## Step 2: Clean the file

Most failed imports are data problems, not software problems. Before you upload:

- **Remove duplicates** by email address. If one person has two rows, merge them.
- **Delete blank rows and columns,** and any notes in the header area.
- **Use one value per cell.** Do not put two emails or two phone numbers in one cell.
- **Standardise dates** in one format, such as 2026-03-14.
- **Save as UTF-8 CSV** so names with accents do not break.
- **Match names** for jobs and stages exactly to what exists in the ATS, including spelling and capitals.
- **Archive people you will never contact,** such as those who asked to be removed.

If your source is a spreadsheet that grew over years, give yourself an afternoon for this step. It is the part that decides whether the import works.

## Step 3: Map the columns

The importer will ask you to match each column in your file to a field in the ATS. Some do this automatically by header name. Check every mapping, especially stage, source and custom fields. If a field is missing in the ATS, create it first. A wrong mapping is easy to make and tedious to undo across hundreds of records.

## Step 4: Import a small test batch

Import 10 to 20 rows first. Then open the records and check that names, emails, jobs, stages and tags landed where you expect. Fix anything wrong in your source file, not in the ATS, so the full import is clean. Several vendors' help pages recommend a sample import before the full one.

## Step 5: Import the rest and check the counts

Run the full import. Then compare the number of rows in your file with the number of candidates created, and spot-check ten records at random. If the counts differ, look for rows the importer skipped, usually because of a duplicate email or an invalid value.

## What about resumes and attachments?

A CSV holds text, not files. Ashby says plainly that a CSV import does not include resumes or other files. Common ways to attach them:

- **Email import.** Ashby, for example, lets you forward PDF resumes to an upload address, up to 10 per email. Fine for small batches.
- **A ZIP of resumes** alongside the CSV, where the ATS supports it. Some tools take a roles file, an applicants file and a ZIP together.
- **A request to support.** Some vendors will attach resumes in bulk after the candidates exist, if you ask.

If resumes matter, pick the method before you build the CSV, since it affects which columns you need.

## Do you need consent to import old candidates?

Often you do, or at least you need to check. If you hold personal data about people in the EU or UK, you need a lawful basis, and a candidate who applied three years ago for a role that closed may not still be covered. Practical steps: decide a retention period, remove people who asked to be deleted, and say in your privacy notice how long you keep candidate data. This is general information, not legal advice. Ask counsel if you are unsure.

## How long does an import take?

The upload itself is usually quick, from seconds to a few minutes for a few thousand rows. The time goes into preparation. For a small team with a few hundred candidates, plan half a day: an hour to export from the old system, two to clean the file, and an hour for the test batch and checks. Larger or messier data takes longer, and so does anything that needs resumes attached. If the move is part of switching systems, add the time for mapping stages, as our [switch ATS guide](/blog/how-to-switch-ats) describes.

Also ask whether the new vendor charges for import or migration help. It is one of the extra costs we list in our guide to [ATS hidden costs](/blog/ats-hidden-costs).

## What goes wrong, and how to fix it

| Problem | Likely cause | Fix |
|---|---|---|
| Import rejected | Header names do not match the template | Use the vendor's template |
| Rows skipped | Duplicate email or blank required field | Dedupe and fill required fields |
| Candidates in the wrong stage | Stage names differ from the ATS | Match spelling and capitals |
| Garbled names | File not saved as UTF-8 | Re-save as UTF-8 CSV |
| Dates wrong or empty | Mixed date formats | Use one format |
| No resumes | CSV cannot carry files | Use email import or a ZIP |

## Where does Zliptal stand?

Zliptal does not have a self-serve bulk import yet. If you are moving to it, the simplest path is to start new roles in Zliptal and let your old system finish the roles already in progress. Our guide on [how to switch ATS](/blog/how-to-switch-ats) walks through running both systems side by side. If a bulk import is a must-have for you, check that before you choose.

## Frequently asked questions

### How do I import candidates into an ATS?

Clean your spreadsheet, match its columns to your ATS's template, upload it through the import tool, map the fields, import a small test batch, check it, then import the rest. Always confirm the counts afterwards.

### What file format do ATS imports use?

Most importers take a CSV file, and some also accept JSON or Excel. Manatal, for example, accepts CSV or JSON for candidate imports. Save your CSV as UTF-8 so special characters survive.

### Can I import resumes with a CSV?

Usually not. A CSV carries text fields only. Resumes are attached by email import, a ZIP file or a request to your vendor's support team, depending on the ATS.

### Should I import all my old candidates?

Not necessarily. Import active candidates first, and import historical candidates after go-live only if you will use them. Check consent and retention rules before you load old records.

### How many candidates should I import as a test?

Ten to twenty is enough to catch mapping errors. Check each field on a few records before you run the full import.

### Does Zliptal import candidates from a CSV?

Not yet. There is no self-serve import. Start new roles in Zliptal and let your previous ATS finish the roles already in progress.
