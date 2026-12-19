---
name: Rasmus Helleberg Eriksen
slug: rasmus
role: Co-founder, Software Engineer
location: Denmark
summary: >-
  Software engineer working across connected devices and applied machine
  learning, with a particular interest in how systems behave once real people
  are using them.
focus:
  - Embedded and IoT
  - Applied machine learning
  - System evaluation
socials:
  github: https://github.com/Helleberg
  linkedin: ''
  email: rasmus@qhstudios.dk
weight: 2

cv:
  headline: Software Engineer, connected devices and applied machine learning
  updated: 2026-12-19
  email: rasmus@qhstudios.dk
  website: https://qhstudios.dk
  summary: >-
    Software engineer with an MSc in software engineering. I work between
    embedded systems and applied machine learning, and I care about the part of
    the job most projects skip: designing an evaluation that could actually
    prove you wrong.
  sections:
    - title: Experience
      kind: timeline
      entries:
        - title: Junior Software Developer
          org: Gibotech A/S
          location: Odense, Denmark

        - title: Co-founder and Software Engineer
          org: QH Studios
          location: Denmark
          start: 2024
          summary: >-
            Co-run a two-person software studio, owning device-side work and
            study design across projects.
          tags:
            - Embedded
            - Python

    # Rasmus: the Gibotech entry has no `start` yet, so its date column reads
    # "Present". Add `start: 2026-08` (year and month) once you have it, and
    # any earlier roles as further entries in the same shape.

    - title: Education
      kind: timeline
      entries:
        - title: MSc, Software Engineering
          org: University of Southern Denmark
          location: Odense, Denmark
          start: 2024-09
          end: 2026-06
          summary: >-
            Thesis: Federated Reinforcement Learning for Recommendation Systems.
            Ran the Raspberry Pi 5 experiments and the seven-day field study
            with 63 contributing participants.
          href: /work/federated-recommendation
        - title: BSc, Software Engineering
          org: University of Southern Denmark
          location: Odense, Denmark
          start: 2021-09
          end: 2024-06
          summary: >-
            Final project: secure and scalable ESP32 fleet management on the
            Toit platform, including the ATHENA on-device agent.
          href: /work/toit-fleet-management

    - title: Publications
      kind: list
      entries:
        - title: 'Operationalizing the Karlskrona Manifesto by Design: The Case of Sustainable Software Engineering of Adaptive Food-Nudging Systems'
          org: ICSE 2027, Software Engineering in Society track. Accepted
          start: 2027
          href: /papers/karlskrona-manifesto-by-design

  skills:
    - group: Languages
      items: [Python, Toit, TypeScript, C]
    - group: Devices
      items: [ESP32, Raspberry Pi, MQTT, OTA updates]
    - group: Backend
      items: [FastAPI, Spring Boot, PostgreSQL, Docker]
    - group: Machine learning
      items: [PyTorch, Federated learning, Experiment design]
    - group: Practice
      items: [Field studies, Statistical analysis, Technical writing]
---

I co-founded QH Studios with Magnus after our master's thesis. The thesis is
still the clearest example of how we like to work: build the thing properly,
then design an evaluation honest enough that it could have embarrassed us.

## What I work on

I work closest to the hardware and to the study design. On the Toit project that
meant device grouping and over-the-air updates across an ESP32 fleet. On the
thesis it meant the controlled Raspberry Pi experiments and the seven-day field
study, including the parts of the analysis that ended up limiting what we were
willing to claim.

## Current questions

- What does a machine learning system cost to run on hardware somebody owns,
  rather than hardware somebody rents?
- How much of a measured effect is the intervention, and how much is the person?
- Where does keeping data on the device stop being worth it?

## How I like to work

- Decide what would change your mind before you collect the data.
- Report the limitation in the same breath as the result.
- Prefer a smaller claim you can defend.
