---
name: Magnus Quist
slug: magnus
role: Co-founder, Software Engineer
location: Odense, Denmark
avatar: /people/magnus.jpg
summary: >-
  Full-stack software engineer and consultant. At Hesehus I work across several
  companies' solutions at once, moving between the interface, the services
  behind it and the integrations in between.
focus:
  - Consulting across client solutions
  - Full-stack development
  - Backend services and integrations
socials:
  github: https://github.com/MagnusQuist
  linkedin: ''
  email: magnus@qhstudios.dk
weight: 1

cv:
  headline: Software Engineer and consultant, full-stack
  updated: 2026-12-19
  email: magnus@qhstudios.dk
  website: https://qhstudios.dk
  summary: >-
    Full-stack software engineer working as a consultant. I move between
    different companies' solutions and build end to end in each, from the
    interface down to the services behind it, mostly in TypeScript, Vue, Node,
    Java and Python. What I care about is that the thing is still readable and
    still working a year after it shipped, for whoever owns it next.
  sections:
    - title: Experience
      kind: timeline
      entries:
        - title: Software Engineer
          org: Hesehus
          location: Odense, Denmark
          start: 2026-11
          summary: >-
            Consultancy work across several companies' solutions at the same
            time, rather than a single product.

        - title: Full-stack Software Engineer
          org: Gul&Gratis
          location: Odense, Denmark
          start: 2026-05
          end: 2026-10
          bullets:
            - Architected and implemented a new transaction system across payment gateways and logistics providers.
            - Built backend services and APIs carrying high-volume e-commerce traffic.
            - Maintained a marketplace platform with over 1.5 million active users.
            - Frontend work on the buying and selling flows, both interface and load time.
            - Payment security and data integrity, including the compliance requirements that come with handling money.
            - Worked in a cross-functional team on an agile cycle.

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
        - title: 'Operationalizing the Karlskrona Manifesto by Design: The Case of Sustainable Software Engineering of Adaptive Food-Nudging Systems'
          org: ICSE 2027, Software Engineering in Society track. Accepted
          start: 2027
          href: /papers/karlskrona-manifesto-by-design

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

Day to day I work as a consultant at Hesehus, across several companies'
solutions rather than one product. Each one arrives with its own codebase, its
own constraints and its own people, and the job is to be useful in it quickly
and leave it in better shape than I found it.

Before that I built from the inside of two products: payment and logistics
integration for a marketplace serving over 1.5 million users, and frontend and
backend systems for commercial robotics. That is the depth I bring with me.

The through-line is owning a feature end to end. I would rather understand how a
change moves through the UI, the service behind it and the data underneath than
hand it across a boundary and hope.

## What I work on outside the day job

The research side is where the studio's slower work happens: distributed
systems, on-device machine learning, and the question of what a model actually
costs once it leaves a benchmark and lands on real hardware. Our thesis was
largely an attempt to measure that for one specific case.

## How I like to work

- Learn how a system is used before changing how it is built.
- Write the interface before the implementation.
- Justify a dependency by what it would cost to remove, not by what it saves today.
- Measure before optimising, and keep the measurement afterwards.
- Leave the codebase legible to whoever reads it next.
