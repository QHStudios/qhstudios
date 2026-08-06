---
title: Two engineers, one studio.
subtitle: >-
  QH Studios is Magnus Quist and Rasmus Helleberg Eriksen. We build software on
  our own time, and we publish what we found out building it.
description: >-
  QH Studios is a software studio founded by Magnus Quist and Rasmus Helleberg
  Eriksen, working across distributed systems, machine learning and connected
  devices.
---

## Where this came from

We met studying software engineering and never really worked apart after that.
The bachelor project was an on-premise fleet manager for ESP32 devices, built
because the vendor's own tool needed a cloud we were not allowed to use. The
master's thesis was a grocery recommender that trains on the phone, so raw
interaction data never leaves it.

Two very different problems. The same argument underneath both: somebody else's
infrastructure is a dependency, and it is worth knowing what it costs to not
have one.

By the end of the thesis, the way we worked together was the most useful thing
either of us had built. So we kept it, gave it a name, and carried on.

## What we work on

Backend services and the architecture underneath them. Machine learning that has
to run on hardware someone owns, rather than in a region someone rents. Fleets
of small devices that need updating, grouping and securing without a vendor in
the middle. The thread through all of it is that correctness matters more than
velocity, and that somebody will still be operating the result in a few years.

And now a game, which is neither of those things and is the point. It is early.
We are not going to talk about it until there is something to play.

## How we work

Everything here is ours, built outside a job. That cuts both ways. Nothing ships
to a date somebody else picked, and nothing is finished until we can explain why
it works. That is slower, and it is the reason the write-ups exist at all.

A project starts as a written problem statement rather than a plan. If we cannot
describe the problem in prose we both agree with, we are not ready to build
anything. Scope stays small enough that one of us can hold the whole thing in
their head. Documentation is written while the work happens, because written
afterwards it is fiction. And either of us can say a thing is a bad idea,
including about our own.

The habit that came out of the research and stayed: report the limitation next
to the result. Our thesis found federated training cut the network footprint
about 19 times and raised per-round on-device energy about 74 percent. Neither
number means anything on its own. The finding was being precise about which of
the two constraints you had decided to optimise for, and saying so.
