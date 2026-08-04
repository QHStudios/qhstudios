---
title: Signal Archive
summary: An open dataset and search interface for a decade of public sensor readings, rebuilt from scattered CSV dumps.
year: 2024
date: 2024-04-21
status: archived
role: Data engineering and interface
stack:
  - Python
  - DuckDB
  - Svelte
tags:
  - Open data
  - Research tooling
contributors:
  - magnus
  - rasmus
links:
  - label: Dataset
    href: https://example.com
  - label: Repository
    href: https://github.com/
featured: false
weight: 2
---

<!-- PLACEHOLDER — replace with the real project write-up. -->

## Background

The readings were public, in the sense that they existed on a server somewhere
in forty-one differently-formatted CSV files. Using them meant a week of
cleaning before a single question could be asked, which meant almost nobody
asked one.

## The work

We normalised the whole archive into a single columnar file, documented every
transformation we applied, and published both the result and the pipeline that
produced it. The search interface is deliberately thin — the point was the data,
not the app.

- One reproducible pipeline, versioned alongside the output.
- Every unit conversion and gap-filling decision recorded in the changelog.
- Original files preserved unmodified, so our choices can be checked.

## Status

Archived. The upstream provider now publishes a normalised feed of its own,
which was the outcome we wanted. The pipeline remains available for anyone
working with the historical files, and the documentation of the quirks in the
2016–2019 range is, as far as we know, still the only one that exists.
