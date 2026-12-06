# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| 2.x     | :white_check_mark: |
| 1.x     | :x:                |

## Reporting a Vulnerability

We take the security of AURU seriously. If you discover a security vulnerability,
please report it responsibly.

### How to Report

1. **Do not** open a public GitHub issue for security vulnerabilities.
2. Email the maintainer at [mhjjoy2014@gmail.com](mailto:mhjjoy2014@gmail.com) with:
   - A clear description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)
3. You will receive an acknowledgment within 72 hours.
4. We will provide a status update within 7 days.

### Disclosure Policy

- We will not disclose the vulnerability publicly until a fix is available.
- Reporters will be credited (unless they prefer to remain anonymous).
- We may offer public recognition for responsibly disclosed vulnerabilities.

## Security Best Practices for Contributors

- **Never** commit `.env.local` or any file containing real Supabase keys, API secrets, or database credentials.
- **Never** commit `config.php` or legacy PHP files with credentials.
- **Never** share passwords, API keys, or secrets in issues, pull requests, or chat.
- Use environment variables for all secrets (see `.env.example`).
- The `XOR_KEY` used for binary encryption should be treated as a secret — override it via environment variable in production.

## Scope

This policy covers:
- Source code in this repository
- Supabase schema and RLS policies
- Environment configuration templates

This policy does not cover:
- Third-party services (Supabase, AWS, etc.) — report those to their respective vendors.
