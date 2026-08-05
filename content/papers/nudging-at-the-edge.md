---
title: 'Nudging at the Edge: Engineering an Adaptive Recommender System with On-Device Personalization and Federated Synchronization'
authors:
  - Mahyar Tourchi Moghaddam
  - Francesco Daghero
  - Magnus Quist
  - Rasmus Helleberg Eriksen
  - Tiziano Santilli
  - Mina Alipour
institution: University of Southern Denmark, Odense, Denmark
venue: ACM SIGCHI Symposium on Engineering Interactive Computing Systems (EICS) 2027
venueShort: EICS 2027
year: 2027
type: conference
status: under-review
statusNote: Round 1, submission 8586
project: federated-recommendation
featured: true
weight: 1
tags:
  - Engineering complex interactive systems
  - Agents and intelligent systems
  - Mobile devices and mobile interaction
  - Green technologies
abstract: >-
  Personalized recommendation systems are promising channels for steering
  everyday consumption toward positive impact. Still, effective personalization
  has historically required centralizing sensitive interaction data, and most
  evidence on technology-mediated nudging comes from single-session studies that
  cannot reveal how nudges behave under repeated, routine use.

  This paper
  presents the engineering and empirical evaluation of an adaptive sustainable
  food-nudging system that keeps personalization state and raw behavioral data
  local to the client, a data-local design in the sense of the GDPR's
  data-minimization principle. The system delivers just-in-time
  sustainable-substitution nudges inside a grocery-shopping application: a shared
  neural backbone encodes a 21-dimensional substitution context, and three Linear
  Thompson Sampling heads select the substitute item, estimate price sensitivity,
  and choose among six nudge framings grounded in distinct psychological
  mechanisms. Personalization runs entirely on-device in two deployable
  configurations: federated, with asynchronous FedBuff aggregation of backbone
  updates, and centralized, with server-side training on raw interaction tuples,
  plus a no-recommendation control.

  We evaluate the system through three
  controlled experiments at the edge and a seven-day between-subjects field
  deployment, run on isolated per-participant hosted client instances with full
  system semantics, whose 68 active participants produced 1,981 logged nudge
  interactions and complete synchronization telemetry, and an independent
  redeployment of the revised build. At interaction time, the two learning
  configurations are indistinguishable (latency, CPU, memory); they diverge only
  at synchronization, where federation cuts the network footprint by roughly 19
  times while adding about 74% per-round on-device energy. In training dynamics,
  centralized training converges monotonically to a lower predictive loss (BCE
  0.236 vs. 0.313) while FedBuff settles into a bounded stabilization band. The
  field telemetry sharpens the network story into a lifetime property: the
  centralized model bundle grows with accumulated personalization state from 43kB
  to a 1.91MB median within one week while the federated payload holds constant,
  a 43 times end-of-week asymmetry, across 675 synchronizations without a single
  failure.

  While comprehensive, the field cohort with 68 users requires even
  further scaling to compare the three configurations head-to-head. Thus, we add
  a population-scale simulation whose simulated users are calibrated to reproduce
  the field study's acceptance statistics, and evaluate all three deployable
  configurations, plus a random floor and an oracle ceiling, under one matched
  protocol across 88 experiment runs. The frozen pre-trained baseline is
  behaviorally indistinguishable from random choice; online adaptation recovers
  39% (centralized) and 61% (federated) of the oracle-random gap, with the
  federated configuration ahead of the centralized one by 6.3 percentage points
  (all six seeds). Two factorial control arms decompose that configuration
  difference: with per-user personalization heads held fixed, changing only the
  backbone-training locus moves acceptance by less than one point, while with the
  locus held fixed, per-user versus pooled personalization accounts for 7.0
  points; backbone federation without personalization performs exactly at the
  frozen baseline.

  The performance-critical component is per-user personalization
  state, which the data-local design keeps on the client; the advantage grows
  with population heterogeneity, reverses only for near-homogeneous populations,
  survives 60% participation with dropout, and is insensitive to the FedBuff
  buffer size. A digital-twin experiment replays the exact field protocol and
  reproduces the held-out aggregate signatures the calibration never targeted,
  the round-by-round trajectory and the policy-shaped exposure mix, within a few
  points, while not resolving the small-cohort between-arm contrast.

  In the field
  itself, nudge framing significantly shifted acceptance (chi^2(5)=18.1,
  p=.0028), with loss framing most effective behaviorally (45.0%) yet not
  consciously endorsed, a dual-process dissociation, while acceptance rose with
  the CO2e savings on offer, fell with price premiums and pool size, and
  between-person differences explained 30% of latent-scale outcome variance
  (logistic ICC), far exceeding both the framing effect and the non-significant
  deployment-mode contrast. Individual framing preferences proved stable and
  predictive within the week, yet seven rounds left the policy too little runway
  to exploit them; attention habituated (median dwell fell 53%) while behavioral
  acceptance stayed flat, and the redeployment reproduced these signatures end to
  end with fresh users on the revised build.
bibtex: |
  @unpublished{moghaddam2027nudging,
    title  = {Nudging at the Edge: Engineering an Adaptive Recommender System
              with On-Device Personalization and Federated Synchronization},
    author = {Tourchi Moghaddam, Mahyar and Daghero, Francesco and
              Quist, Magnus and Helleberg Eriksen, Rasmus and
              Santilli, Tiziano and Alipour, Mina},
    year   = {2027},
    note   = {Under review at ACM EICS 2027}
  }
---

## Contribution

The paper contributes:

1. A dual-loop reference architecture for data-local adaptive interactive
   systems, expressed as four design decisions with explicit QoS and QoE
   trade-offs.
2. A mode-parameterized personalization algorithm that isolates all differences
   between deployment configurations in one switch.
3. An evaluation method that makes architectural choices decidable, using a
   single-switch implementation plus factorial control arms to separate training
   locus from personalization granularity.
4. A validated simulation process for adaptive systems, executing the production
   learning modules and validated by digital-twin replay against held-out field
   signatures.
5. A construct-validity lesson showing model-loss metrics invert deployed policy
   quality, motivating policy-level evaluation with floor and ceiling arms.
6. Reusable tooling (system, deployment package, simulations, telemetry
   analysis), plus the finding that model-exchange cost is a lifetime property
   that grows with accumulated personalization state.

## Headline results

- Federation cuts the network footprint by roughly **19 times** at
  synchronization, while adding about **74%** per-round on-device energy.
- The centralized model bundle grows from **43kB to a 1.91MB median** within a
  week as personalization state accumulates, while the federated payload holds
  constant: a **43 times** end-of-week asymmetry across **675 synchronizations**
  with no failures.
- Online adaptation recovers **39%** (centralized) and **61%** (federated) of
  the gap between a random floor and an oracle ceiling, with federated ahead by
  **6.3 percentage points** across all six seeds.
- The performance-critical component is per-user personalization state, not
  where the backbone trains. Holding personalization fixed, the training locus
  moves acceptance by less than one point; holding the locus fixed, per-user
  versus pooled personalization accounts for **7.0 points**.
- Nudge framing significantly shifted acceptance, chi^2(5) = 18.1, p = .0028.
  Loss framing was the most effective behaviorally at **45.0%**, yet was not
  consciously endorsed by participants.

## Our part in it

We built and evaluated the system as part of our MSc thesis at the University of
Southern Denmark, and the paper extends that work with a population-scale
simulation, factorial control arms and an independent redeployment.
