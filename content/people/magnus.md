---
name: Magnus Quist
slug: magnus
role: Co-founder, Full-stack Software Engineer
location: Odense, Denmark
accent: violet
summary: >-
  Full-stack software engineer working across frontend and backend, currently
  building payment and transaction infrastructure for a marketplace with over
  1.5 million active users.
focus:
  - Full-stack development
  - TypeScript and Vue
  - Backend services and APIs
socials:
  github: https://github.com/MagnusQuist
  linkedin: ''
  email: magnus@qhstudios.dk
weight: 1

cv:
  headline: Full-stack Software Engineer
  updated: 2026-08-05
  email: magnus@qhstudios.dk
  website: https://qhstudios.dk
  summary: >-
    Full-stack software engineer experienced in building scalable, user-focused
    applications across frontend and backend systems. Skilled in TypeScript,
    VueJS, NodeJS, Java, and Python, with hands-on experience developing
    end-to-end solutions from UI to backend services. Focused on clean design,
    reliability, and delivering impactful software.
  sections:
    - title: Experience
      kind: timeline
      entries:
        - title: Full-stack Software Engineer
          org: Gul&Gratis
          location: Odense, Denmark
          start: 2026-05
          bullets:
            - Architecting and implementing a new transaction system integrating payment gateways and logistics providers.
            - Developing scalable backend services and APIs for high-volume e-commerce transactions.
            - Maintaining and evolving a large-scale marketplace platform with over 1.5 million active users.
            - Improving frontend user experience through UI/UX enhancements and performance optimizations.
            - Ensuring secure payment processing, data integrity, and compliance with industry best practices.
            - Collaborating in an agile, cross-functional development team to deliver production-ready software.

        - title: Software Engineer
          org: Mobile Industrial Robots (MiR)
          location: Odense, Denmark
          start: 2024-11
          end: 2026-04
          bullets:
            - Developed and maintained next-generation frontend systems for robotics applications using VueJS, TypeScript, and NodeJS.
            - Contributed across the full stack, implementing features from UI components down to backend services and protobuf-based interfaces.
            - Owned features end-to-end, ensuring consistency between frontend behaviour and underlying system logic.
            - Collaborated cross-functionally to evolve and maintain a large-scale, production robotics codebase.

        - title: Student Software Engineer
          org: Mobile Industrial Robots (MiR)
          location: Odense, Denmark
          start: 2018-10
          end: 2024-11
          bullets:
            - Developed internal tools to support regression testing and improve software release workflows.
            - Built an embedded battery diagnostics tool enabling fault detection, reducing unnecessary replacements and customer costs.
            - Designed and implemented a fleet simulation tool to model multi-robot orchestration and evaluate system performance at scale.
            - Contributed across Test, Embedded, Backend, and Frontend teams, gaining full-stack exposure across the robotics platform.
            - Supported frontend maintenance tasks, improving team efficiency and reducing backlog.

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
            Built and evaluated a federated contextual bandit against a
            centralised equivalent, across three Raspberry Pi 5 experiments and
            a seven-day field study.
          href: /work/federated-recommendation
        - title: BSc, Software Engineering
          org: University of Southern Denmark
          location: Odense, Denmark
          start: 2021-09
          end: 2024-06
          summary: >-
            Final project: a prototype for secure and scalable management of
            ESP32 devices on the Toit platform, including the ATHENA on-device
            agent and a microservice fleet management system.
          href: /work/toit-fleet-management

    - title: Publications
      kind: list
      entries:
        - title: 'Nudging at the Edge: Engineering an Adaptive Recommender System with On-Device Personalization and Federated Synchronization'
          org: Submitted to ACM EICS 2027, under review
          start: 2027
          href: /papers/nudging-at-the-edge

  skills:
    - group: Languages
      items: [TypeScript, JavaScript, Java, Python, SQL]
    - group: Frontend
      items: [Vue.js, Node.js, UI/UX]
    - group: Backend
      items: [Spring Boot, FastAPI, REST APIs, Protobuf]
    - group: Platform
      items: [PostgreSQL, Docker, AWS, Git]
    - group: Machine learning
      items: [PyTorch, Federated learning, Contextual bandits]
---

I co-founded QH Studios with Rasmus after we finished our master's thesis
together. We had spent six months building a federated recommendation system and
measuring what it actually cost to run, and the habit of finishing a piece of
work by writing down what we found stuck.

## What I work on

Day to day I build full-stack products: transaction systems, APIs and the
interfaces on top of them. Most recently that has meant payment and logistics
integration for a marketplace serving over 1.5 million users, and before that
frontend and backend systems for commercial robotics.

The through-line is owning a feature end to end. I would rather understand how a
change moves through the UI, the service behind it and the data underneath than
hand it across a boundary and hope.

## What I work on outside the day job

The research side is where the studio's slower work happens: distributed
systems, on-device machine learning, and the question of what a model actually
costs once it leaves a benchmark and lands on real hardware. Our thesis was
largely an attempt to measure that for one specific case.

## How I like to work

- Write the interface before the implementation.
- Prefer boring technology unless the problem genuinely demands otherwise.
- Measure before optimising, and keep the measurement afterwards.
- Leave the codebase legible to whoever reads it next.
