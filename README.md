# AURU — Secure Document Verification Platform

**Course:** CSE472 Cloud Computing  
**Stack:** Next.js 14 + Supabase (PostgreSQL + Auth)  
**License:** [MIT](LICENSE)  
**Run:** `npm run dev` (single command — frontend + backend via Supabase)

---

## What is AURU?

AURU is a secure document verification platform built around **government ID-based identity** and **face verification** as the security gatekeeper.

Any organization — education boards, transport authorities, utility companies, ministries — can use AURU to let users register, verify their identity via face matching, submit document photos for verification, and receive encrypted verification badges on approved documents.

**Core flow:**

1. **Register** with government ID number + phone number.
2. **Set up face verification** — capture ID photo, then verify live face with head-movement prompts (left, right, up, down). This locks the account to the real person.
3. **Request document verification** — select a document type and capture a photo via camera.
4. **Cross-device capture** — laptop initiates a session; mobile camera captures the document photo.
5. **Admin review** — organization admin reviews the document, face match score, and verification code, then approves or rejects.
6. **Verification badge** — on approval, the user receives an encrypted binary verification code to prove authenticity.

**Security layer:** document photos and face photos are encoded to binary, XOR-encrypted, and transmitted. Face verification gates all account access.

| Component | Purpose |
|-----------|---------|
| Identity gate | Government ID + phone registration |
| Biometric gate | Face verification with head-movement liveness |
| Document intake | Camera capture → binary → XOR-encrypted → authority |
| Admin workflow | Verify / reject requests with audit trail |
| Proof of authenticity | Encrypted verification code badge on approval |

---

## Quick Start

Anyone can run this locally in about 5 minutes.

### Prerequisites

- **Node.js** 20.x or later ([download](https://nodejs.org/))
- **npm** 10.x or later (comes with Node.js)
- A **[Supabase](https://supabase.com)** account (free tier works)
- A camera-enabled device (laptop webcam or mobile phone)

### 1. Clone the repository

```bash
git clone https://github.com/MahmudulHasanJoy/auru.git
cd auru
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Get these values from: **https://supabase.com/dashboard → Your Project → Settings → API**

> **Security:** `.env.local` is gitignored and must never be committed. It contains placeholders only.

### 4. Set up the database

1. Go to **https://supabase.com/dashboard → Your Project → SQL Editor**
2. Copy the entire contents of [`supabase_schema.sql`](supabase_schema.sql)
3. Paste and run it

This creates: `profiles`, `organizations`, `document_requests`, `face_verification_sessions` with Row Level Security (RLS) policies and seeded organizations.

### 5. Start the app

```bash
npm run dev
```

Open **http://localhost:3000**

### 6. Verify it works

- Register with a government ID number + phone number
- Complete face setup (capture ID photo + head-movement verification)
- Request a document verification
- Log in as an admin to review and approve/reject

---

## Project Structure

```
auru/
├── .github/
│   └── workflows/
│       └── ci.yml                # CI: lint, type-check, build on PRs
├── supabase_schema.sql           # Database schema (run in Supabase SQL Editor)
├── Dockerfile                    # Containerized production build
├── .env.example                  # Environment variable template (copy to .env.local)
├── .gitignore                    # Excludes node_modules, .next, .env*, supabase/
├── LICENSE                       # MIT License
├── CODE_OF_CONDUCT.md            # Contributor Covenant
├── CONTRIBUTING.md               # How to contribute
├── SECURITY.md                   # Security vulnerability reporting policy
├── CHANGELOG.md                  # Version history
├── package.json                  # Dependencies + scripts
├── tsconfig.json                 # TypeScript config (strict mode)
├── next.config.js                # Next.js config
├── tailwind.config.js            # Tailwind CSS config
├── postcss.config.js             # PostCSS plugins
├── .editorconfig                 # Editor formatting standards
├── .prettierrc                   # Prettier formatting rules
├── .eslintrc.json                # ESLint rules
├── README.md                     # This file
└── src/
    ├── app/
    │   ├── page.tsx              # Landing page
    │   ├── layout.tsx            # Root layout + Navbar
    │   ├── globals.css
    │   ├── login/page.tsx        # ID + phone sign in
    │   ├── register/page.tsx     # ID + phone registration
    │   ├── face-setup/page.tsx   # ID photo capture + face verification setup
    │   ├── face-verify/page.tsx  # Standalone face verification (cross-device)
    │   ├── documents/page.tsx    # Document type selection
    │   ├── capture/page.tsx      # Document photo capture via camera
    │   ├── dashboard/page.tsx    # User dashboard: requests, status, codes
    │   ├── admin/page.tsx        # Admin verification queue (Verify/Reject)
    │   ├── admin/chrono/page.tsx # Chronological audit trail
    │   ├── middleware.ts         # Auth route protection (/dashboard, /admin)
    │   └── api/
    │       ├── requests/route.ts      # GET/POST document requests
    │       └── requests/[id]/route.ts # GET/PATCH/DELETE single request
    ├── components/
    │   ├── Navbar.tsx            # Sign-out, role-aware links
    │   ├── CameraCapture.tsx     # getUserMedia → canvas → binary → encrypt
    │   ├── FaceVerification.tsx  # Head movements + match (simulated)
    │   ├── CrossDeviceLink.tsx   # QR/link session laptop → mobile capture
    │   ├── BinaryImage.tsx       # Binary → blob URL render + verification code
    │   ├── AdminQueue.tsx        # Admin verification queue UI
    │   └── DocumentUpload.tsx    # Document upload UI
    ├── lib/
    │   ├── supabase.ts           # Lazy Supabase client (no build-time crash)
    │   └── binary.ts             # Binary encode/decode + XOR encrypt/decrypt
    └── middleware.ts             # Route protection
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Your Supabase anon (public) key |
| `AURU_XOR_KEY` | No | XOR encryption key for binary photo data (default: `AURU-SECURE-2026` — **change for production**) |
| `AWS_S3_BUCKET_NAME` | No | S3 bucket name (optional, for document storage instead of binary-in-DB) |
| `AWS_REGION` | No | AWS region (default: `us-east-1`) |
| `AWS_ACCESS_KEY_ID` | No | AWS access key (optional) |
| `AWS_SECRET_ACCESS_KEY` | No | AWS secret key (optional) |

Copy `.env.example` to `.env.local` and fill in your own values. `.env.local` is gitignored — **never commit it**.

---

## Security

- Government ID + phone registration (no email-only accounts)
- Face verification required before any document access
- Head-movement liveness detection (left, right, up, down)
- Document photos and face photos binary-encoded + XOR-encrypted
- Verification codes issued as encrypted binary strings
- Row Level Security (RLS) on all Supabase tables
- Cross-device session tokens for laptop → mobile capture
- Route protection middleware on `/dashboard` and `/admin`

### Non-negotiable security rules

- **Never** commit `.env.local` or any file with real Supabase keys, DB passwords, or API secrets
- **Never** commit legacy PHP files or `config.php`
- **Never** share passwords or API keys in issues, pull requests, or chat
- Rotate the `AURU_XOR_KEY` for production deployments

See [SECURITY.md](SECURITY.md) for vulnerability reporting.

---

## Database Setup

Run [`supabase_schema.sql`](supabase_schema.sql) in your Supabase project's SQL Editor. It creates:

| Table | Purpose |
|-------|---------|
| `profiles` | User accounts — ID, phone, role, face_verified flag, ID photo URL |
| `organizations` | Verifying authorities (super_admin / sub_admin) |
| `document_requests` | Document submissions — type, status, binary data, face match score, verification codes |
| `face_verification_sessions` | Cross-device laptop → mobile capture sessions |

**RLS policies** ensure:
- Users see only their own profile, requests, and face sessions
- Admins (super_admin / sub_admin) see all data for their scope
- Organizations are publicly readable

### Customizing for your country / sector

The schema seeds example organizations. Edit [`supabase_schema.sql`](supabase_schema.sql) → "Seed organizations" section and replace with your local authorities (transport, education, utilities, ministerial, etc.).

---

## Face Verification (Production Note)

The current `FaceVerification.tsx` uses a **simulated face match** (`simulateFaceMatch()`). For production, integrate with a real biometric API:

- **AWS Rekognition** (`CompareFaces`)
- **Azure Face API** (`Verify Face`)
- **Face++** or similar

Replace `simulateFaceMatch()` in `src/components/FaceVerification.tsx` with your chosen provider.

---

## Architecture

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   User      │─────▶│   Next.js 14     │─────▶│    Supabase     │
│  (Browser)  │      │  (App Router)    │      │  (PostgreSQL)   │
└─────────────┘      └──────────────────┘      └─────────────────┘
       │                       │                        │
       │  camera capture       │  RLS + Auth            │  encrypted storage
       │  (binary + XOR)       │  route protection      │  RLS policies
       ▼                       ▼                        ▼
┌─────────────────────────────────────────────────────────────────┐
│  Face verification (head-movement liveness)  │  Admin review queue  │
│  Document intake (cross-device QR session)   │  Verify / Reject     │
│  Encrypted verification code badge           │  Chronological audit │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Reference

### `GET /api/requests`
List document requests for the authenticated user.

### `POST /api/requests`
Create a new document request.
**Body:** `{ document_type, organization_category, document_photo_binary, face_photo_binary, ... }`

### `GET /api/requests/[id]`
Get a single document request by ID.

### `PATCH /api/requests/[id]`
Update a request (admin only — approve/reject).
**Body:** `{ status: 'verified' | 'rejected', admin_notes?, ... }`

### `DELETE /api/requests/[id]`
Delete a request (owner only).

All API routes are protected by Supabase Auth middleware.

---

## Deployment

### Option 1: Vercel (recommended)

1. Push to GitHub
2. Connect your repo at [vercel.com](https://vercel.com)
3. Add environment variables in Vercel project settings
4. Deploy on every push to `main`

### Option 2: Docker

```bash
docker build -t auru .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=... \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=... \
  auru
```

### Option 3: Any Node.js host

```bash
npm run build
npm start
```

---

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct, pull request process, and style guidelines.

---

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.
