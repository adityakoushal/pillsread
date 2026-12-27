# PillsRead (`#social-good`)

> **Snap a photo of any medicine strip or prescription (or type its name) to understand it in plain English or Hindi, catch expiry dates and dangerous duplicate-salt overlaps against your private Family Cabinet, and instantly find nearby open pharmacies that have it in stock.**

**Live Preview (AWS Amplify Gen 3):** [https://preview-ybrp--pillsread.amplify.app](https://preview-ybrp--pillsread.amplify.app)  
**Region:** `ap-southeast-2` • **Monthly Cost:** `$0.00/month` (Basic Free Plan)

Built on the **new AWS Amplify (Gen 3)** Basic free plan (`$0.00/month`, no time limit) using the **`aws-amplify` skill** conventions from the **AWS Agent Toolkit** (`aws amplifygen3`, `amplify.jsonc`, `migrations/` SQL schema with Row-Level Security, Better Auth, and PostgREST Data API).

---

## Architecture Diagram

```mermaid
flowchart LR
  User["User / Caregiver (Mobile or Web)"] -->|HTTPS| CF["CloudFront CDN + AWS WAF & Shield Standard"]
  CF --> Next["Next.js 15 App Router (@aws-amplifygen3/adapter-nextjs)"]
  Next -->|"POST /api/analyze-medicine"| Bedrock["Amazon Bedrock (Claude 3.5 Haiku / Nova Lite)"]
  Next -->|"GET /api/nearby-pharmacies"| Places["Google Places API (with Fallback Dataset)"]
  Next -->|"Better Auth JWT + PostgREST"| API["Amplify Gen 3 Data API"]
  API --> PG["Serverless PostgreSQL 17 + Row-Level Security (RLS)"]
  Doctor["Doctor (24h Share Link)"] -->|"/emergency/[token]"| Next
```

---

## Core Screens & Features

1. **Home / AI Scanner (`/`)**
   - Glassmorphic dark-slate Hero Scanner with drag-and-drop upload & mobile camera capture
   - **Animated Emerald Laser Scan Beam** with live step pills (*"Reading label..." → "Checking active salt..." → "Scanning Family Cabinet..."*)
   - **1-Click Sample Strip Demo** (`Dolo 650` triggers Duplicate Salt Guard against pre-seeded `Crocin Advance`)
   - Sliding **`EN / हिंदी`** pill toggle updating UI labels & AI explanations smoothly
2. **Bento Result Dashboard**
   - Top red **Duplicate Salt Detected** warning banner if active salt matches any Family Cabinet item
   - Dedicated **Expiry Status Gauge** (`Safe` / `Expiring Soon` / `Expired`)
   - Plain-language **What It Treats**, **When to Take It**, and safety notes
   - Bold 48px+ action buttons: **Save to Family Cabinet** & **Find Nearby Open Stores**
3. **Nearby Open Pharmacies (`/pharmacies`)**
   - Distance filters (`1 km`, `3 km`, `5 km`) + **`Open Now Only`** toggle
   - Pulsing green **`OPEN NOW`** dots + community stock signals
   - Quick actions: **Directions** (Google Maps), **WhatsApp Check** (pre-filled message), and **Mark Found Here** (writes live to `pharmacy_stock`)
4. **Family Cabinet (`/cabinet`) & 24-Hour Doctor Link (`/emergency/[token]`)**
   - Sortable private medicine list with expiry countdown badges
   - **Generate 24-Hour Doctor Link** creating a read-only, expiring summary via PostgreSQL `SECURITY DEFINER` RPC

---

## AWS Amplify Gen 3 Database Schema (`migrations/20261224160000_init.sql`)

| Table / RPC | Access Control (PostgreSQL RLS) |
| --- | --- |
| `public.family_medicines` | Private per user: `SELECT/INSERT/UPDATE/DELETE` allowed only when `user_id = (SELECT auth.uid())` |
| `public.pharmacy_stock` | Public `SELECT` (`anon`, `authenticated`); authenticated-only `INSERT`/`UPDATE` |
| `public.emergency_shares` | Owner-only token management (`user_id = (SELECT auth.uid())`) |
| `public.get_emergency_medicines(p_token)` | Safe read-only RPC returning non-expired medicine summaries without exposing `user_id` |

---

## Exact Monthly Cost Breakdown (`$0.00/month`)

| AWS Service | Plan / Tier | Monthly Cost |
| --- | --- | --- |
| **AWS Amplify Gen 3 Hosting & CDN** | Basic Plan (Free forever) | `$0.00` |
| **Serverless PostgreSQL 17 + PostgREST Data API** | Included in Basic Plan | `$0.00` |
| **Managed Better Auth** | Included in Basic Plan | `$0.00` |
| **AWS WAF & Shield Standard** | Built-in by default | `$0.00` |
| **Amazon Bedrock (Live AI Lookup)** | Optional (curated data is used only by the explicit 1-click demo) | Live lookup is usage-based |
| **Total Monthly Hosting Cost** | **Basic Free Plan** | **`$0.00 / month`** |

---

## Environment Variables (`.env.example`)

Create a `.env.local` file for local development (on deploy, Amplify automatically injects `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`):

```env
# AWS Amplify Gen 3 (auto-injected by Amplify on deploy)
AMPLIFY_BACKEND_URL=
AMPLIFY_BACKEND_PUBLISHABLE_KEY=

# Amazon Bedrock live analysis (the 1-click demo uses the curated catalog)
AWS_REGION=us-east-1
BEDROCK_MODEL_ID=us.anthropic.claude-3-5-haiku-20241022-v1:0
# Or: BEDROCK_MODEL_ID=amazon.nova-lite-v1:0

# In Amplify, prefer the SSR compute IAM role with bedrock:InvokeModel permission.
# Do not add long-lived AWS keys to source control.
# Local development can use the AWS SDK credential chain or temporary credentials:
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=
# AWS_SESSION_TOKEN=
# USE_BEDROCK_IAM_ROLE=true

# Optional: Geoapify Places API for live nearby pharmacies
GEOAPIFY_API_KEY=

# Optional: Public base URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Local Setup & Deploy to AWS Amplify Gen 3

### 1. Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` — Demo Mode works immediately with zero API keys!

### 2. Install AWS CLI v2 & the `aws-amplify` Skill
```bash
# Verify AWS Amplify Gen 3 CLI
aws amplifygen3 help

# Add the official AWS Agent Toolkit Amplify skill
aws agent-toolkit add-skill --skill-name aws-amplify

# Authenticate
aws login
aws sts get-caller-identity
```

### 3. Create & Deploy on Amplify Gen 3 (`*.amplify.app`)
```bash
# Optional: run full backend locally in Docker
aws amplifygen3 local run

# Create the Amplify Gen 3 app and deploy preview environment
aws amplifygen3 create --name pillsread
aws amplifygen3 deploy --env preview

# Verify applied SQL migrations & RLS lint
aws amplifygen3 migration list --env preview
aws amplifygen3 db lint --env preview --level error
```

---

## AWS Agent Toolkit Confirmation

This project follows the official **AWS Amplify Gen 3** architecture and CLI workflow from the **AWS Agent Toolkit `aws-amplify` skill** (`amplify.jsonc`, immutable timestamped SQL migrations in `migrations/`, Better Auth + PostgREST Data API, explicit grants + Row-Level Security using `(SELECT auth.uid())`, and `@aws-amplifygen3/adapter-nextjs`). Legacy Amplify Gen 2 TypeScript backend files and `amplify.yml` are **not** used.

---

> **Medical Disclaimer:** PillsRead is an informational aid only — always follow your doctor's or pharmacist's prescription and verify printed labels directly.
