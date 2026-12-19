---
title: Federated Reinforcement Learning for Recommendation Systems
summary: A grocery recommender that personalises entirely on-device, so raw interaction data never leaves the client, benchmarked against a centralised build of the same system.
year: 2026
date: 2026-06-01
status: archived
cover: /covers/federated-recommendation.jpg
highlights:
  - value: 19x
    label: smaller network footprint with federation
  - value: +74%
    label: on-device energy per round, the cost of training locally
  - value: 7 days
    label: of field study, with 63 participants
  - value: 12.9 ms
    label: median federated inference, against 14.4 ms centralised
kind: MSc thesis
role: Design, implementation and evaluation
stack:
  - Python
  - PyTorch
  - FastAPI
  - Vue 3
  - PostgreSQL
  - Docker
  - AWS
tags:
  - Federated learning
  - Recommender systems
  - Edge computing
  - Behavioural nudging
contributors:
  - magnus
  - rasmus
collaborators:
  - name: Mahyar Tourchi Moghaddam
    role: Supervisor
  - name: Francesco Daghero
    role: Co-supervisor
  - name: Mina Alipour
    role: Data analysis support
links:
  - label: Client repository
    href: https://github.com/Helleberg/FedRL-Recommendation-Client
  - label: Server repository
    href: https://github.com/MagnusQuist/FedRL-Recommendation-Server
featured: true
weight: 1
---

## The problem

Personalised food recommendation is a plausible lever on the environmental cost
of a weekly shop. Food production accounts for roughly a quarter of global
greenhouse gas emissions, and a recommender that nudges a shopper toward a
lower-impact substitute changes demand without restricting choice.

The catch is that personalisation is normally paid for with data. Purchasing
patterns reveal dietary habits, health conditions and allergies, and GDPR limits
how far that data can be centralised. Yang et al. call this the
**privacy-personalisation paradox**: better recommendations want more data,
regulation wants less.

Federated learning offers a way out, keeping raw interaction data on the device
and sharing only model updates. What was underexplored was the engineering
question: what does that actually cost on hardware someone might own, and does
the user notice?

## What we built

A recommender for sustainable food substitution, deployed as a simulated grocery
shopping app. When a shopper adds an item to their cart, the system may offer a
lower-impact substitute, framed as one of six nudges.

The model splits into a **shared backbone** and **local personalisation heads**.
A 21-dimensional context vector encodes the substitution, price deltas and
nutritional differences, passes through an encoder (21 to 64, ReLU, 64 to 32,
Tanh) and produces a 32-dimensional embedding. Three Linear Thompson Sampling
heads consume it: one picks the substitute item, one estimates price
sensitivity, and one selects which nudge to show. A reward predictor trains the
backbone.

The whole thing runs in three configurations that differ only in where learning
happens:

- **Federated.** The backbone trains on-device at the end of each shopping
  round; only backbone weights are uploaded. The personalisation heads never
  leave the client. The server aggregates with **FedBuff** asynchronous buffered
  aggregation, weighting each client update by its interaction count and
  down-weighting stale updates.
- **Centralised.** Clients upload raw interaction tuples and the server retrains
  on a 2,000-tuple sliding pool, redistributing one global model.
- **Control.** No recommendations at all, as a behavioural baseline.

Inference runs locally in every configuration, so the user-facing path is
identical across conditions. That was deliberate: a recommender that added even
a second of latency to the add-to-cart flow would have contaminated the
behavioural comparison.

### The six nudges

Each framing targets a different psychological mechanism: **environmental
impact** (CO2e saved), **social norm** (what other shoppers chose), **health
benefit** (nutritional advantage), **loss framing** (what keeping your choice
costs you), **curiosity** (an unexpected equivalence, "saves the CO2 of a 7 km
car ride"), and **anchoring** (relative percentage comparison).

## How we evaluated it

Three controlled experiments on a Raspberry Pi 5 and one seven-day field study.
Only 35 percent of published HCI nudge studies run longer than a single session,
so the week-long deployment was the point rather than a detail.

The field study ran 81 isolated client containers on AWS, each participant
getting their own full-stack client at their own subdomain, with a central
FastAPI server and PostgreSQL behind it. 63 participants contributed at least
one round: 41 in the intervention arm, 22 in control.

## What we found

**At interaction time the two configurations are indistinguishable.** Inference
latency sat at a median of 12.9 ms federated against 14.4 ms centralised. CPU
was 3.2 percent in both. Both run identical local code, so this is what should
happen, and confirming it matters because it removes latency as a confound.

**They diverge entirely at synchronisation, in opposite directions.**

- Federation cut the network footprint about **19 times**: 8.97 MB against
  174.31 MB over 100 rounds. Centralised is download-dominated because the
  server redistributes the full model bundle every round.
- Federation raised per-round on-device energy about **74 percent**, roughly
  210 J against 120.8 J. The extra 91 J is on-device training. Centralised
  training runs on the server, so its on-device figure is inference only.
- Federation carries a steady **52 MB** memory overhead for the local heads and
  update buffers.

**The two learn differently, not just at different speeds.** Centralised
training converged monotonically to a lower loss (BCE 0.236 against 0.313).
Federated FedBuff aggregation under non-IID data settled into a bounded
stabilisation band rather than a fixed point. That band is the expected
signature of staleness-weighted asynchronous aggregation, not a failure to
converge. The 0.077 gap is the predictive cost of keeping data on the device.

**On the user side, framing mattered less than the person.** Loss framing was
the most accepted nudge at 39.4 percent and the health-benefit framing the least
at 26.5 percent. But roughly **28 percent of the variance in acceptance came
from differences between participants**, which dwarfs the 13-point spread across
nudges. Clustering found three types: 19 active acceptors, 17 skeptics who
rejected almost everything quickly, and 5 deliberators who took over nine
seconds per offer.

Two findings we did not expect:

- **Behaviour and endorsement came apart.** Loss framing shifted behaviour most
  while participants ranked it only fourth in persuasiveness. Anchoring won the
  endorsement and placed fifth in behaviour. The nudge that worked best was the
  one people were least able to notice working on them.
- **Attention habituated but behaviour did not.** Median dwell time per
  recommendation fell 55 percent over the week, from 5.8 seconds to 2.6, while
  acceptance stayed flat. A study measuring engagement alone would have
  concluded the system was failing.

## What it means

The federated versus centralised choice is a deployment-context decision, not a
quality one. If bandwidth is the constraint, federation wins comfortably. If
on-device battery is the constraint, it does not. Neither showed up as something
a user could feel.

## Honest limitations

The field analysis pooled the federated and centralised arms into a single
intervention condition, so the study does not claim to compare recommendation
quality between them. Dropout was also asymmetric (9 percent federated against
26 percent centralised), which is not significant at this sample size but means
the small acceptance gap between arms could reflect who stayed rather than what
the architecture did.

The power figures come from five manual readings of a USB meter rather than a
continuous profile. They establish where the energy cost falls and which
direction the trade-off runs; they are not a calibrated constant.

## Where it went next

The work continued past the thesis into a paper with our supervisors and
colleagues at the University of Southern Denmark, accepted at ICSE 2027 in the
Software Engineering in Society track. It asks a wider question than the thesis
did: not only what the system costs to run, but whether a service built to make
shopping more sustainable is sustainable itself, and for whom.

The answer is organised around the five dimensions of the Karlskrona Manifesto.
Each one fixes an architecture decision and a prediction, and the deployment
logs test it. The headline is a ledger: 422 verified product replacements, about
104 kg CO2e saved at equal food mass, and an operating footprint for the system
itself of roughly 10 g.
