---
title: Detecting Semantic Schema Drift in Continuously Deployed Data Pipelines
authors:
  - Magnus Quist
  - Rasmus Helleberg Eriksen
venue: IEEE International Conference on Data Engineering (ICDE)
venueShort: ICDE
year: 2025
type: conference
abstract: >-
  Structural schema validation catches type and nullability changes but is blind to
  semantic drift, where a column retains its type while its meaning changes. We
  characterise semantic drift in production pipelines, propose a lightweight
  distributional monitor that requires no labelled data, and evaluate it against
  eighteen months of production history from three organisations.
doi: 10.0000/placeholder.2025.002
pdf: https://example.com/paper.pdf
code: https://github.com/
dataset: https://example.com/dataset
tags:
  - Data engineering
  - Systems
  - Monitoring
featured: true
bibtex: |
  @inproceedings{quist2025schema,
    title     = {Detecting Semantic Schema Drift in Continuously Deployed Data Pipelines},
    author    = {Quist, Magnus and Eriksen, Rasmus Helleberg},
    booktitle = {IEEE International Conference on Data Engineering},
    series    = {ICDE},
    year      = {2025},
    doi       = {10.0000/placeholder.2025.002}
  }
---

<!-- PLACEHOLDER — replace with the real paper record. -->

## Summary

A column typed `integer` that used to hold minutes and now holds seconds passes
every structural check ever written for it. This paper is about that class of
failure, which we found to be both common and slow to detect — a median of 23
days between introduction and discovery in our sample.

## Method

The monitor compares the distribution of each column against its own recent
history rather than against a specification, which means it needs no labels and
no upfront modelling. Alerts are ranked by how far the change exceeds the
column's own historical variability.

## Results

Across eighteen months of production history the monitor recovered 71% of
retrospectively confirmed drift incidents at a false-positive rate the operators
described as tolerable. It performs poorly on low-cardinality categorical columns
and on genuinely seasonal data, both discussed at length in Section 6.
