# Contributing to AURU

Thank you for considering a contribution to AURU — a secure government document verification platform.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it. Please report unacceptable conduct to the project maintainers.

## Getting Started

### Prerequisites
- Node.js 20.x or later
- npm 10.x or later
- A [Supabase](https://supabase.com) account (free tier is sufficient)
- A camera-enabled device (for face verification and document capture)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/MahmudulHasanJoy/auru.git
cd auru

# 2. Install dependencies
npm install

# 3. Copy the environment template
cp .env.example .env.local

# 4. Fill in .env.local with your Supabase credentials
#    Get them from: https://supabase.com/dashboard → Project → Settings → API

# 5. Set up the database
#    - Open https://supabase.com/dashboard → Your Project → SQL Editor
#    - Paste and run the full contents of supabase_schema.sql

# 6. Start the development server
npm run dev

# 7. Open http://localhost:3000
```

## How to Contribute

1. **Fork** the repository and create your branch from `main`.
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes** with clear, focused commits.
4. **Run the build**: `npm run build` must exit 0.
5. **Run lint**: `npm run lint` must pass.
6. **Commit** using conventional commit messages (e.g., `feat:`, `fix:`, `docs:`, `refactor:`).
7. **Push** to your fork and open a Pull Request against `main`.

## Pull Request Process

1. Update the README.md if your change affects setup, usage, or configuration.
2. Update `supabase_schema.sql` if your change modifies the database.
3. Add or update tests for new functionality.
4. Ensure `npm run build` and `npm run lint` both pass.
5. The maintainers will review your PR. Be prepared to address review comments.

## Style Guidelines

- **TypeScript**: Use strict mode. Avoid `any` where possible.
- **React/Next.js**: Use Server Components by default; mark interactive components `'use client'`.
- **Components**: PascalCase filenames (`FaceVerification.tsx`).
- **Functions**: camelCase (`fileToBinary`, `encryptBinary`).
- **Constants**: UPPER_SNAKE_CASE (`XOR_KEY`).
- **Files**: Prettier formatting (2-space indent, double quotes, no semicolons where Prettier config allows).
- **Commits**: Conventional Commits format (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).

## Reporting Bugs

Open an issue with:
- A clear title and description
- Steps to reproduce
- Expected vs. actual behavior
- Screenshots (if applicable)
- Your environment (OS, Node version, browser)

## Suggesting Features

Open an issue describing:
- The problem you're trying to solve
- Your proposed solution
- Any trade-offs or alternative approaches you considered

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.
