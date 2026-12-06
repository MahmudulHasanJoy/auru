# Changelog

All notable changes to AURU will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] — 2026-12-06

### Added
- Next.js 14 + Supabase (PostgreSQL + Auth) stack
- NID + phone number registration
- Face verification setup with head-movement liveness (left, right, up, down)
- Document photo capture via camera (web/mobile)
- Cross-device capture (laptop → mobile via QR/session token)
- Document types: Academic Transcript, Driving License, Family Card, Result/Marksheet
- Verifying authorities: Registrar, BRTA, DESCO/DPDC, Education Board/University
- Binary encoding + XOR encryption for document and face photos
- Encrypted verification codes issued on approval
- Row Level Security (RLS) on all Supabase tables
- Role-based access: student, super_admin, sub_admin
- Admin verification queue with Verify/Reject actions
- Chronological audit trail (`/admin/chrono`)
- Supabase schema SQL with seeded organizations
- Middleware-based route protection (`/dashboard`, `/admin`)

### Changed
- Refactored from legacy PHP/LAMP to Next.js + Supabase
- Removed `config.php` and all old PHP files from the repository
- Sanitized README (removed credentials and handoff details)

### Security
- `.env.local` is gitignored; `.env.example` contains placeholders only
- XOR-encrypted binary transmission for photos
- Face verification gates all account access

## [1.0.0] — 2026-11-01

### Added
- Initial PHP/LAMP implementation
- Basic NID registration
- Document upload and admin review

### Removed
- Legacy PHP files and `config.php` with hardcoded credentials (see commit `f7b9d06`)
