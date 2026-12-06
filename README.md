# AURU — Secure Government Document Verification Platform

**Course:** CSE472 Cloud Computing  
**Stack:** Next.js 14 + Node.js + Supabase (PostgreSQL)  
**Run:** `npm run dev` (single command — frontend + backend + database via Supabase)

---

## Project Concept

AURU is a government document verification platform. A user (student or citizen) submits a document photo for verification. The request goes to the relevant government sub-organization (e.g., BRTA for driving licenses, Registrar Office for academic transcripts, University Admin for student ID cards). A super admin (ministerial administration) oversees all sub-organizations.

**Security layer:** the document photo is encoded to binary, XOR-encrypted, and transmitted to the authority. After verification, the authority returns the photo with an encrypted verification code — also binary-encoded — which the user decodes to verify authenticity.

**Document types:**
- Academic Transcript → Registrar Office
- Student ID Card → University Admin
- Driving License → BRTA

---

## Quick Start

```bash
# 1. Copy environment template
cp .env.example .env.local

# 2. Fill in your Supabase credentials in .env.local
#    Get them from https://supabase.com/dashboard → Project → Settings → API

# 3. Run the Supabase schema in your project's SQL Editor
#    See supabase_schema.sql

# 4. Start everything with one command
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Project Structure

```
src/
  app/
    page.tsx              # Landing page
    login/page.tsx        # Sign in
    register/page.tsx     # Sign up (student / super_admin / sub_admin)
    dashboard/page.tsx    # User dashboard: submit requests, view status
    admin/page.tsx        # Super admin queue
    api/
      requests/route.ts   # GET/POST document requests
      requests/[id]/route.ts # GET/PATCH/DELETE single request
  components/
    Navbar.tsx
    DocumentUpload.tsx    # Photo → binary → encrypted upload
    AdminQueue.tsx        # Admin verify/reject with encrypted code
    BinaryImage.tsx       # Binary → photo decode with verification badge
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

---

## Security

- All document photos are binary-encoded and XOR-encrypted before transmission
- Verification codes are encrypted binary strings issued by the verifying authority
- Row Level Security (RLS) on all Supabase tables
- No credential files are committed — see `.gitignore`

---

## Database Setup

Run `supabase_schema.sql` in your Supabase project's SQL Editor. This creates:
- `profiles` — user accounts with roles (student, super_admin, sub_admin)
- `organizations` — BRTA, Registrar, University Admin, DESCO, DPDC, Ministerial
- `document_requests` — verification requests with binary data, status, and verification codes

RLS policies ensure users only see their own requests; admins can see all.
