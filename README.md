# AURU — Secure Government Document Verification Platform (v2)

**Course:** CSE472 Cloud Computing  
**Stack:** Next.js 14 + Supabase (PostgreSQL + Auth)  
**Run:** `npm run dev` (single command — frontend + backend via Supabase)

---

## Project Concept

AURU is a government document verification platform built around **NID-based identity** and **face verification** as the security gatekeeper.

**How it works:**

1. **NID Registration** — User registers with their NID or Birth Certificate number + phone number.
2. **Face Setup** — User captures their NID photo, then verifies their live face against it using head-movement prompts (left, right, up, down). This locks the account to the real person.
3. **Document Request** — User selects a document type (Transcript, Driving License, Family Card, Result) and captures a photo via camera.
4. **Cross-Device Capture** — Laptop initiates a session; mobile camera captures the document photo; data is sent to the government authority.
5. **Admin Verification** — Sub-organization admin (BRTA, Registrar, DESCO, DPDC, etc.) reviews and approves or rejects.
6. **Verification Code** — On approval, the user receives an encrypted binary verification code to prove authenticity.

**Security layer:** document photos and face photos are encoded to binary, XOR-encrypted, and transmitted. Face verification gates all account access.

| Document | Verifying Authority |
|---|---|
| Academic Transcript | Registrar Office |
| Driving License | BRTA |
| Family Card | DESCO / DPDC |
| Result / Marksheet | Education Board / University |

---

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/MahmudulHasanJoy/auru.git
cd auru

# 2. Copy environment template
cp .env.example .env.local

# 3. Fill in your Supabase credentials in .env.local
#    Get them from https://supabase.com/dashboard → Project → Settings → API

# 4. Run the Supabase schema in your project's SQL Editor
#    See supabase_schema.sql

# 5. Install dependencies (if needed) and start
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Project Structure

```
src/
  app/
    page.tsx              # Landing page
    login/page.tsx        # NID + phone sign in
    register/page.tsx     # NID + phone registration
    face-setup/page.tsx   # NID photo capture + face verification setup
    face-verify/page.tsx  # Standalone face verification (cross-device)
    documents/page.tsx    # 4 document type selection
    capture/page.tsx      # Document photo capture
    dashboard/page.tsx    # User dashboard: requests, status, codes
    admin/page.tsx        # Super admin verification queue
    api/
      requests/route.ts   # GET/POST document requests
      requests/[id]/route.ts # GET/PATCH/DELETE single request
  components/
    Navbar.tsx
    CameraCapture.tsx     # Mobile/web camera capture
    FaceVerification.tsx  # Head-movement face matching (left/right/up/down)
    CrossDeviceLink.tsx   # QR/link session for laptop → mobile capture
  lib/
    supabase.ts           # Supabase client
    binary.ts             # Binary encode/decode + XOR encrypt/decrypt
  middleware.ts           # Auth route protection
supabase_schema.sql       # Database schema (run in Supabase SQL Editor)
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon (public) key |

Copy `.env.example` to `.env.local` and fill in your own values. `.env.local` is gitignored — never commit it.

---

## Security

- NID + phone registration (no email-only accounts)
- Face verification required before any document access
- Head-movement liveness detection (left, right, up, down)
- Document photos and face photos binary-encoded + XOR-encrypted
- Verification codes issued as encrypted binary strings
- Row Level Security (RLS) on all Supabase tables
- Cross-device session tokens for laptop → mobile capture

**Non-negotiable:**
- Never commit `.env.local` or any file with real Supabase keys, DB passwords, or API secrets
- Never commit old PHP files or `config.php`
- Never share passwords in chat

---

## Database Setup

Run `supabase_schema.sql` in your Supabase project's SQL Editor. Creates:
- `profiles` — NID, phone, face_verified flag, NID photo URL
- `organizations` — BRTA, Registrar, University Admin, DESCO, DPDC, Ministerial
- `document_requests` — 4 doc types, binary data, face match score, verification codes
- `face_verification_sessions` — cross-device laptop/mobile sessions

RLS ensures users see only their own data; admins see all.

---

## Third-Party Face Matching (Production)

The current `FaceVerification.tsx` uses a simulated face match. For production, integrate with:
- AWS Rekognition (CompareFaces)
- Azure Face API (Verify Face)
- Face++ or similar

Replace `simulateFaceMatch()` in `src/components/FaceVerification.tsx` with your chosen API.
