# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| Live (`main` / GitHub Pages) | :white_check_mark: |

Live deployment: https://hojiakbaryusupoff-coder.github.io/TalabaMate/

## Reporting a Vulnerability

If you discover a security vulnerability in **Student Accountant — TDIU**, please report it privately rather than opening a public issue:

- **Telegram:** [@NOINTEREST](https://t.me/NOINTEREST)
- **GitHub:** Use the **Security → Advisories → Report a vulnerability** tab in this repository.

Please include a brief description of the issue and steps to reproduce it. We will review reports as quickly as possible.

## Notes

- All client-side calculations run locally in the browser; no payment card credentials are collected or stored.
- Firebase client configuration in `firebase-applet-config.json` is public by design; access control is enforced via Firestore Security Rules (`firestore.rules`).
