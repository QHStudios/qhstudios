---
title: Secure and Scalable Management of Ubiquitous Smart Devices on the Toit Platform
summary: An on-premise fleet manager for ESP32 devices, built because the vendor's own tool required a cloud we were not allowed to use.
year: 2024
date: 2024-06-01
status: archived
cover: /covers/toit-fleet-management.jpg
highlights:
  - value: '7'
    label: components, from the gateway to the MQTT broker
  - value: 30 s
    label: heartbeat from every device, over MQTT with TLS
  - value: OTA
    label: firmware updates to a separate partition, with fallback
  - value: '0'
    label: vendor clouds needed to run any of it
kind: BSc project
role: Design, implementation and evaluation
stack:
  - Toit
  - Java
  - Spring Boot
  - Vue 3
  - TypeScript
  - PostgreSQL
  - MQTT
  - Docker
tags:
  - IoT
  - Fleet management
  - Microservices
  - Security
contributors:
  - magnus
  - rasmus
collaborators:
  - name: Kristian Kanstrup Johnsen
    role: Co-author
  - name: Sani Abdullahi
    role: Supervisor
  - name: Krzysztof Sierszecki
    role: Co-supervisor
  - name: Ashkan Zare
    role: Co-supervisor
featured: true
weight: 2
---

## The problem

Managing one ESP32 is easy. Managing a few thousand of them, across sites, with
firmware that needs updating and access that needs controlling, is a different
job. It gets harder again when the deployment cannot depend on a vendor cloud,
which is the normal situation in industrial and regulated settings.

## Why not use the tool that already existed

Toit ships its own fleet manager, **Artemis**, and on paper it does what we
needed. Three things ruled it out:

- It is **closed source**, so we could not analyse or extend the parts that
  mattered to the project.
- It requires a **permanent connection to Toit's cloud**, which makes it unusable
  in the closed on-premise environment the system was specified for.
- Its free tier caps at **10 connected devices**, well below the scale the
  system was meant to handle.

So we built our own, and the interesting part of the project became what you
have to reproduce yourself once the managed option is off the table.

## Why Toit at all

Toit is a high-level platform for ESP32 development, and its containerisation is
what makes fleet-scale management tractable. A traditional flash wipes the
device; Toit runs a virtual machine on the chip and deploys applications as
independent containers, so a single application can be replaced without
reflashing everything else or losing existing state. Multiple containers run
side by side and are maintained separately.

## What we built

**SensorSync**, a microservice fleet management system, plus **ATHENA**, the
on-device agent that connects an ESP32 to it.

The microservice split was chosen for three specific properties rather than
fashion: services scale independently under load, a compromised service is
contained rather than fatal, and each piece stays small enough to reason about.

- **Gateway API** (Spring Cloud Gateway) is the single entry point. It validates
  the JWT on every request, routes by URL predicate, and load-balances across
  service instances with round robin.
- **Service Registry** (Netflix Eureka) lets services register themselves and be
  discovered by name, so nothing hardcodes another service's address.
- **Authentication Service** issues and validates JSON Web Tokens, storing
  credentials with encrypted passwords.
- **Device Service** owns device and device-group data in PostgreSQL. Health
  monitoring runs on database triggers over each device's `last_ping`
  timestamp, flipping a device offline once it stops reporting.
- **Firmware Service** performs the over-the-air update. It queries GitHub for
  the latest Toit and ATHENA releases, downloads and unpacks them, injects the
  ATHENA snapshot and the device's WiFi configuration into the firmware
  envelope, and compiles a flashable `ota.bin` through a Makefile.
- **Message Service** bridges the broker and the rest of the system, converting
  MQTT payloads into device records.
- **MQTT Broker** (Eclipse Mosquitto) carries all device traffic over TLS.

### ATHENA

ATHENA runs as a Toit container on the device. On boot it validates any pending
firmware, announces itself on `devices/new`, then publishes its UUID, Toit
version and ATHENA version to `lifecycle/status` every 30 seconds at QoS 0,
because a missed heartbeat costs nothing.

For updates it subscribes to `firmware/update/{uuid}`. On receiving a message it
pulls the prepared binary from the Firmware Service using the requesting user's
JWT, then writes it to a **separate flash partition** so the running firmware
survives a failed install. While writing, it opens a WebSocket server so the
frontend can show real progress rather than a spinner. On completion the device
reboots into the new partition and validates; if validation fails it falls back.

### Frontend

A Vue 3 single-page app in TypeScript with Pinia and shadcn-vue. A router guard
checks the JWT before every protected route. The API client is organised into
modules, each of which can attach a background worker that polls its endpoint on
an interval, so the dashboard reflects live device state without manual refresh.

## Choosing the protocol

We compared HTTPS, MQTT and CoAP. CoAP is genuinely better in constrained
environments and carries far less overhead per message. We chose MQTT anyway,
for two reasons: its quality-of-service levels let us guarantee delivery of the
messages that matter (a firmware update) while letting heartbeats be lossy, and
its publish-subscribe model maps onto a microservice architecture in a way
CoAP's request-response model does not.

## Outcome

A device can be added to the fleet, grouped, monitored and updated over the air,
with every service endpoint behind authentication and all device traffic
encrypted. Deployment is a single Docker Compose file pulling images built by
GitHub Actions, with health checks ordering service startup.

## What we did not finish

Three requirements went unmet and we said so rather than quietly dropping them.
Toit containers cannot be added, removed or updated over the air, so changing
what runs on a device still means physical access. Account registration is also
open to anyone who can reach the endpoint, which in a real deployment would need
administrator approval.

The most interesting part of the build was the grouping model rather than the
update mechanism. Once devices can be addressed as sets instead of
individually, most fleet operations stop being a script and become a query.
