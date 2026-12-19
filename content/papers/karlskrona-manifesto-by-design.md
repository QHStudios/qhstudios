---
title: 'Operationalizing the Karlskrona Manifesto by Design: The Case of Sustainable Software Engineering of Adaptive Food-Nudging Systems'
authors:
  - Mina Alipour
  - Francesco Daghero
  - Tiziano Santilli
  - Magnus Quist
  - Rasmus Helleberg Eriksen
  - Thiago R. Silva
  - Mahyar Tourchi Moghaddam
institution: The Maersk Mc-Kinney Moller Institute, University of Southern Denmark, Odense, Denmark
venue: 49th IEEE/ACM International Conference on Software Engineering (ICSE 2027), Software Engineering in Society track
venueShort: ICSE 2027 SEIS
year: 2027
type: conference
status: accepted
statusNote: Authors' preprint
project: federated-recommendation
featured: true
weight: 1
dataset: https://zenodo.org/records/23593230
highlights:
  - value: '422'
    label: verified product replacements across a seven-round field study
  - value: 104 kg
    label: CO2e cut at equal food mass, 181.4 kg counted per package
  - value: 93%
    label: of respondents said the system respected their freedom of choice
  - value: 44x
    label: growth of the centralized payload in a week, while the federated one stayed near 43 kB
tags:
  - Karlskrona Manifesto
  - Software design
  - Digital nudging
  - Federated learning
  - Sustainability
abstract: >-
  Food production causes about a third of global greenhouse-gas emissions, and
  more food purchases pass through online grocery interfaces every year.
  AI-based nudging software that offers a lower-carbon substitute at the moment
  of choice can therefore shift demand at scale. Whether such a service is
  itself sustainable, and for whom, is a software engineering question.

  The Karlskrona Manifesto names the five dimensions this question spans:
  environmental, individual, technical, economic, and social. A decade of
  follow-up work turned the manifesto into design-time frameworks; yet the gap
  is designing systems from all five dimensions and measuring on all five at run
  time.

  This paper reports such a system with each dimension fixing one architecture
  decision and one testable prediction. Every nudging system's recommendation
  lowers catalogue emissions by construction, personalization runs on the
  client, synchronization is metered at round boundaries, messages state only
  claims computable from product data, and the learning locus (federated updates
  or centralized pooling) is one configuration switch.

  In a seven-round field study, 68 participants chose products in a replica of a
  national market-leader store. The system produced 422 verified product
  replacements and cut catalogue-estimated emissions by 181.4 kg CO2e (104.0 kg
  at equal food mass). Most replacements were cheaper per package. 93% of
  participants declared the system respected their freedom of choice. The
  federated payload stayed near 43 kB per round while the centralized payload
  grew 44-fold, and the measured operating footprint stayed four orders of
  magnitude below the behavioral saving.

  We contribute the design method, a measured all-five-dimension account of a
  deployed system, and an outcome-unit discipline for sustainability claims.
bibtex: |
  @inproceedings{alipour2027karlskrona,
    title     = {Operationalizing the Karlskrona Manifesto by Design: The Case
                 of Sustainable Software Engineering of Adaptive Food-Nudging
                 Systems},
    author    = {Alipour, Mina and Daghero, Francesco and Santilli, Tiziano and
                 Quist, Magnus and Helleberg Eriksen, Rasmus and
                 Silva, Thiago Rocha and Moghaddam, Mahyar Tourchi},
    booktitle = {49th IEEE/ACM International Conference on Software
                 Engineering: Software Engineering in Society (ICSE-SEIS)},
    year      = {2027},
    note      = {To appear}
  }
---

## The question

A recommender that nudges shoppers toward lower-carbon food is easy to call
sustainable. The paper asks whether the service itself is: where the learning
runs, whose device pays for it, who holds the behavioural data, and whether the
benefit is larger than the system's own footprint.

The Karlskrona Manifesto gives that question five dimensions. Most work built on
it stops at design time. Here every dimension fixes one architecture decision
and one prediction, and the deployment logs are what test the prediction.

## Five dimensions, five commitments

| Dimension | Design commitment | What the deployment showed |
| --- | --- | --- |
| Environmental | Constrain before learning: a substitute is only ever offered if its catalogue CO2e estimate is strictly lower. | 422 verified replacements and 181.4 kg CO2e less per package, 104.0 kg of it at equal food mass. |
| Individual | Personalise on the device and keep every offer a free choice, with equal accept and dismiss actions. | Acceptance held between 30.1% and 45.3% per round for the whole week, and 93% of respondents said their freedom of choice was respected. |
| Technical | Keep the interaction path local and the model small. | Median inference was 3.35 ms federated against 3.60 ms centralized in the field, so the learning setup never showed up in the interface. |
| Economic | Meter the boundary, so every byte and joule lands on a named actor. | The federated payload stayed near 43 kB per round while the centralized one grew 44-fold in a week. Most replacements were cheaper per package. |
| Social | Make influence inspectable: messages state only claims computable from product data. | Replacements reached 32 of 34 intervention participants. The rule also caught one message that implied evidence nobody had collected. |

## What the paper contributes

1. A design method that turns each dimension into one architecture commitment
   with one testable prediction, with the learning locus as a one-switch
   variable.
2. A run-time, measurement-based account of a deployed system covering all five
   dimensions: field logs, bench energy, synchronization telemetry and
   participant perception.
3. An outcome-unit discipline for such accounts: an exact carbon decomposition
   into intensity and mass terms, prices per package and per kilogram, and a
   cost ledger per actor.
4. A replication package that regenerates every reported export statistic and
   every data figure.

## The ledger

The system's own operating footprint over the whole study came to roughly 10 g
CO2e, against a behavioural saving of 104.0 kg at equal food mass. That is four
orders of magnitude apart, and the conclusion survives a tenfold error in either
conversion factor.

The same 422 replacements read as 181.4 kg per package or 104.0 kg at equal
mass, depending on the unit. The paper reports the smaller number as the primary
result, because the rest depends on shoppers not buying the missing food back
later, and one week cannot show that.

## Limits

Carts were simulated and carried no payment, so acceptance measures willingness
rather than purchases. The cohort comes from one country and one week. Device
energy comes from five manual readings per phase on a Raspberry Pi 5, which
supports feasibility and not calibration.

## Our part in it

The system and its field deployment came out of our MSc thesis at the University
of Southern Denmark. The paper takes that work further with our supervisors and
colleagues, reading it through the manifesto's five dimensions.

The research was supported by the Nudge2Green project (1152-00043A), funded by
Food & Bio Cluster Denmark and Innovation Fund Denmark.
