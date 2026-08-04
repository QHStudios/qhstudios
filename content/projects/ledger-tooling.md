---
title: Ledger Tooling
summary: A small suite of internal tools that replaced a spreadsheet nobody was allowed to touch.
year: 2024
date: 2024-11-02
status: live
role: Full-stack development
client: Confidential
stack:
  - Go
  - TypeScript
  - SQLite
tags:
  - Internal tools
  - Client work
contributors:
  - magnus
links:
  - label: Write-up
    href: https://example.com
featured: false
weight: 1
---

<!-- PLACEHOLDER — replace with the real project write-up. -->

## Context

The client ran a critical reconciliation process out of a spreadsheet with
eleven years of history, three hundred columns and exactly one person who
understood it. That person was about to retire.

## What we did

We did not rewrite the spreadsheet. We spent the first two weeks reading it,
then wrote down the rules it encoded as a document the team could argue with.
Roughly a fifth of those rules turned out to be obsolete, and a handful were
wrong in ways that had been quietly cancelling out.

Only after that did we build:

- A Go service holding the reconciliation rules as versioned, testable code.
- An import path that accepts the same files the team already receives, so no
  upstream process had to change.
- A review interface showing every rule that fired on a given record, and why.

## Outcome

The month-end close went from three days to an afternoon, but the number the
client cared about was different: for the first time, two people could explain
the process. The tool is boring by design, and it has needed almost no attention
since handover.

## What we learned

The valuable artefact was the document, not the software. Writing the rules down
in prose surfaced every disagreement before a line of code committed us to one
reading of them. We now start client engagements this way as a matter of course.
