# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report vulnerabilities privately through GitHub's
["Report a vulnerability"](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
feature on this repository. Include reproduction steps and the affected version or commit.

We aim to acknowledge reports within 5 business days.

## Supported versions

Commerce OS is pre-release. Only the `main` branch receives security fixes.

## Ground rules for contributors

- Never commit secrets, tokens, or real customer data — including in tests and fixtures.
- Never log credentials, authorization headers, or personal data.
- Configuration errors must not echo secret values (see `@commerce-os/config`).
- Provider credentials will be encrypted at rest (blueprint §6.3) and decrypted only at the
  connector execution boundary.
