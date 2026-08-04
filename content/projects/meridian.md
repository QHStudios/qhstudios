---
title: Meridian
summary: An interface for reviewing model predictions where disagreeing with the system is a first-class action.
year: 2025
date: 2025-02-09
status: in-progress
role: Research, interface design and frontend
stack:
  - Vue
  - TypeScript
  - Python
  - PyTorch
tags:
  - Human–AI interaction
  - Interface
contributors:
  - rasmus
links:
  - label: Case study
    href: https://example.com
featured: true
weight: 2
---

<!-- PLACEHOLDER — replace with the real project write-up. -->

## The problem

Review interfaces for machine learning systems tend to assume the model is right
and the reviewer is a rubber stamp. The affordances make agreement one click and
disagreement a form. Predictably, agreement rates are high, and they tell you
almost nothing.

## The approach

Meridian inverts the default. Accepting a prediction and rejecting it cost the
same number of interactions, and the interface asks for a reason in both
directions. Uncertainty is shown as an interval the reviewer can argue with
rather than a percentage that reads as authority.

- Confidence is rendered as a range, never a single number.
- The evidence behind a prediction is visible without a second click.
- Reviewer disagreement is logged as signal, and it feeds the next evaluation.

## Where it stands

The system is running in a pilot deployment with a small review team. Early
results suggest reviewers catch a meaningfully larger share of errors when the
interface stops implying the model is probably correct — but the sample is small
and the effect is confounded with novelty. A proper study is the next step, and
it is the subject of the paper we are currently writing.

## Open questions

- How much does the effect survive once the interface stops being new?
- Does asking for a reason on every decision degrade throughput enough to matter?
- What is the right way to surface a model that has become systematically wrong
  in one region of its input space?
