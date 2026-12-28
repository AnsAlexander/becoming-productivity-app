# Becoming — Desktop Productivity App

Becoming is a personal planning and organization application designed around the way students manage their academic, professional, and daily lives. It brings multiple planning tools into a single, local-first interface.

This repository is the **portfolio edition** of a personalized 2027 planner, adapted from the editable application source and desktop wrapper. Personal information, private records, and personalized initial settings are not included. This edition uses its own storage key and desktop profile.

## Features

| Workspace | Features |
|---|---|
| Overview | Daily tasks, priorities, goal progress, and milestone tracking |
| Planner | Daily, weekly, and monthly schedules; recurring events and notes |
| Academics | Course and assignment tracking, GPA estimates, and credit progress |
| Wellness | User-entered wellbeing check-ins, routines, activity and meal records |
| Career | Applications, project tracking, networking contacts, and deadlines |
| Finances | Monthly budgets, transactions, recurring bills, savings goals, and annual summaries |
| Personal | Reading list, goals, important dates, and personal notes |
| Journal | Date-based entries, prompts, mood, reflections, search, and export |

## Technologies

- JavaScript, React, HTML and CSS
- Vite for front-end development and production builds
- Electron desktop wrapper with a restricted local-content protocol
- LocalStorage, validated JSON backup and restore, and CSV export
- Node.js test runner for data models and desktop protocol tests

## Technical Design

The interface uses React components, with date utilities, calculations, and validation separated from the presentation layer. Planner records are persisted locally and can be exported as backups. Financial amounts are represented internally as integer cents. GPA calculations use credit-weighted estimates based on the included grade scale and do not replace an official degree audit.

The desktop wrapper isolates renderer processes, disables Node integration in the renderer, denies permission requests, restricts navigation and serves bundled assets through a local protocol. It does not require a backend or user account.

## Getting Started

Install Node.js 22 or later, then run:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

### Desktop mode

On a Mac, run:

```bash
npm run desktop
```

This builds the front end and launches the portfolio copy using Electron. The first launch requires internet access to download dependencies and Electron. This source edition is not a signed or notarized macOS installer.

### Automated tests

```bash
npm test
```

## Repository Structure

```text
src/               React screens, styles, and data models
public/            Bundled artwork
desktop/           Electron window, protocol handler, and configuration
test/              Data-model tests
package.json       Project scripts and dependencies
```

## Privacy and Scope

- The demo starts with generic settings and empty private records.
- Real planner entries are stored locally, not sent to a backend.
- Local storage is not encrypted; exported backup files may contain sensitive data.
- Do not commit personal backups, academic records, journal entries, or financial information.
- The portfolio edition is based on the editable application source; it does not include the later personalized installer or desktop widget updates.
- The 2027 date range is intentional.

## Development and Assets

Concept and design direction by **Ansley Alexander**, with AI-assisted implementation, iteration and testing. The bundled coastal artwork was AI-generated for the original application. The portfolio edition uses original daily reflection prompts rather than the private edition's licensed scripture excerpts.

Computer Science — Sewanee: The University of the South | Class of 2027
