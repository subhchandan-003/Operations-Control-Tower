# Operations Control Tower

A full-stack MERN application for supply chain operations management — real-time visibility, exception management, dispatch control, quality monitoring, and finance tracking across a hub network.

## Architecture

```
├── server/          # Express + Socket.io backend (port 5000)
│   ├── src/
│   │   ├── config/      # MongoDB connection
│   │   ├── middleware/   # JWT auth, RBAC, hub access control
│   │   ├── models/      # Mongoose schemas (9 models)
│   │   ├── routes/      # API routes (14 modules)
│   │   └── seeds/       # Seed data script
│   └── .env
├── client/          # Next.js 14 frontend (port 3000)
│   ├── src/
│   │   ├── components/  # Layout + UI components
│   │   ├── contexts/    # Auth context
│   │   ├── lib/         # API client, utilities
│   │   ├── pages/       # All application pages
│   │   └── styles/      # Tailwind globals
│   └── next.config.js
└── package.json     # Root workspace orchestrator
```

## Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Backend  | Node.js, Express 4.18, Socket.io 4.7          |
| Database | MongoDB + Mongoose 8.1                        |
| Auth     | JWT (jsonwebtoken), bcryptjs, RBAC (6 roles)  |
| Frontend | Next.js 14, React 18, TypeScript              |
| Styling  | Tailwind CSS 3.4, custom design system        |
| Icons    | Lucide React                                  |
| Charts   | Recharts (integrated in KPI components)       |
| Realtime | Socket.io client                              |

## Prerequisites

- **Node.js** >= 18
- **MongoDB** running locally on `mongodb://localhost:27017` (or update `server/.env`)
- **npm** >= 9

## Quick Start

### 1. Install dependencies

```bash
# From root directory — installs both server and client
npm run install:all
```

### 2. Seed the database

```bash
cd server
node src/seeds/seed.js
```

This creates:
- **7 users** across 6 roles (admin, ops_lead, hub_supervisor, dispatcher, quality_manager, finance_admin)
- **5 hubs** — Nashik, Pune, Mumbai, Bengaluru, Hyderabad (with zones & sensors)
- **60 lots** in various lifecycle stages
- **16 trips** (scheduled, in-transit, completed)
- **12 exception tickets** across severity levels
- **14 days** of KPI snapshots
- Inventory events, sensor readings

### 3. Start development

```bash
# From root — starts both server (5000) and client (3000)
npm run dev
```

Or separately:

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

### 4. Open the app

Navigate to **http://localhost:3000**

## Demo Credentials

| Role             | Email                    | Password     |
|------------------|--------------------------|--------------|
| Admin            | admin@octower.com        | password123  |
| Operations Lead  | ops@octower.com          | password123  |
| Hub Supervisor   | nashik.super@octower.com | password123  |
| Dispatcher       | dispatch@octower.com     | password123  |
| Quality Manager  | quality@octower.com      | password123  |
| Finance Admin    | finance@octower.com      | password123  |

The login page has **quick-login buttons** for each role — just click to authenticate.

## Screens

| Page            | Route           | Description                                                |
|-----------------|-----------------|------------------------------------------------------------|
| Overview        | `/`             | KPI strip, hub tiles, trip list, exception inbox           |
| Hubs            | `/hubs`         | All hubs with status filter                                |
| Hub Detail      | `/hubs/[id]`    | Inventory table, zones/sensors, exceptions, timeline       |
| Inventory       | `/inventory`    | Full lot listing with grade/status/risk filters            |
| Dispatch        | `/dispatch`     | Trip board + timeline view, hub readiness, risk queue      |
| Exceptions      | `/exceptions`   | Exception tickets with SLA, comments, resolve workflow     |
| Quality         | `/quality`      | Grade distribution, override rates, buyer rejections       |
| Finance         | `/finance`      | Payout pipeline, settlements, reconciliation               |
| Compliance      | `/compliance`   | Document tracker, regulatory readiness                     |
| Analytics       | `/analytics`    | KPI trends, hub performance comparison                     |
| Admin           | `/admin`        | User management (CRUD), audit log                          |

## API Reference

All routes prefixed with `/api`. Authentication via `Authorization: Bearer <token>` header.

| Module       | Endpoints                                         |
|--------------|---------------------------------------------------|
| Auth         | `POST /auth/login`, `GET /auth/me`                |
| Overview     | `GET /overview`                                   |
| Hubs         | CRUD `/hubs`, `GET /hubs/:id/summary`             |
| Lots         | CRUD `/lots`, `PATCH /lots/:id/grade`             |
| Inventory    | `GET /inventory`, `GET /inventory/events`          |
| Trips        | CRUD `/trips`, `PATCH /trips/:id/depart`          |
| Dispatch     | `GET /dispatch/board`                             |
| Exceptions   | CRUD `/exceptions`, comments, actions, resolve     |
| Quality      | `GET /quality/overview`, `/quality/compliance`     |
| Finance      | `GET /finance/overview`, `/finance/reconciliation` |
| Sensors      | CRUD `/sensors`                                   |
| KPI          | `GET /kpi/trend`, `/kpi/network`                  |
| Audit        | `GET /audit`                                      |
| Users        | CRUD `/users` (admin only)                        |

## RBAC Roles

| Role             | Access                                              |
|------------------|-----------------------------------------------------|
| `admin`          | Full system access, user management                 |
| `ops_lead`       | All hubs, all operations                            |
| `hub_supervisor` | Scoped to assigned hubs                             |
| `dispatcher`     | Trip & dispatch operations                          |
| `quality_manager`| Quality, compliance, exceptions                     |
| `finance_admin`  | Finance, payouts, reconciliation                    |

## Environment Variables

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/operations-tower
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
```

## License

Internal prototype — GT × Sigmato
