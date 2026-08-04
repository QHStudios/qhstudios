---
title: 'Disagreement Affordances: Rethinking Review Interfaces for Predictive Systems'
authors:
  - Rasmus Helleberg Eriksen
  - Magnus Quist
venue: Proceedings of the ACM Conference on Human Factors in Computing Systems (CHI '25)
venueShort: CHI '25
year: 2025
type: conference
abstract: >-
  Review interfaces for predictive systems routinely make acceptance cheaper than
  rejection, and then report high agreement rates as evidence of model quality. We
  argue that this asymmetry makes agreement uninformative. We present a design
  framework in which disagreement is afforded at equal cost to agreement, report a
  study with 34 reviewers across two domains, and show that symmetric affordances
  surface substantially more model errors without a proportional cost in review
  throughput.
doi: 10.0000/placeholder.2025.001
arxiv: 2501.00000
pdf: https://example.com/paper.pdf
code: https://github.com/
tags:
  - Human–AI interaction
  - Evaluation
  - Interface design
featured: true
bibtex: |
  @inproceedings{eriksen2025disagreement,
    title     = {Disagreement Affordances: Rethinking Review Interfaces for Predictive Systems},
    author    = {Eriksen, Rasmus Helleberg and Quist, Magnus},
    booktitle = {Proceedings of the ACM Conference on Human Factors in Computing Systems},
    series    = {CHI '25},
    year      = {2025},
    doi       = {10.0000/placeholder.2025.001}
  }
---

<!-- PLACEHOLDER — replace with the real paper record. -->

## Summary

The core claim is narrow: if your interface makes "accept" one click and
"reject" a form with a mandatory free-text field, your agreement rate measures
your interface, not your model.

We tested three interface conditions against the same underlying predictions and
found that reviewers in the symmetric condition flagged errors the asymmetric
condition missed — including a cluster of systematic failures that the baseline
interface had absorbed silently for weeks.

## Contributions

- A framework for auditing the cost asymmetry in review interfaces.
- An empirical study across two domains showing the effect on error detection.
- An open implementation of the symmetric review pattern.

## Limitations

The study ran over four weeks, which is not long enough to separate the effect
from novelty. Throughput costs were measured but under-powered. Both are
addressed in ongoing follow-up work.
