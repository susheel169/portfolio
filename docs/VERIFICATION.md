# GitHub Pages verification · 14 December 2026

This package starts from the completed Susheel-Portfolio-Final release. No design, content, résumé, project screenshot, credential, stylesheet, 3D model or dependency changes were required. Deployment changes cover Vite, local links, routing, generation of static pages and metadata, the workflow and the corresponding tests and documentation.

| Local check | Result |
| --- | --- |
| Clean dependency installation | 221 packages installed from the existing lockfile |
| ESLint, strict TypeScript and production build | Passed |
| Unit tests | 46 passed |
| Chromium tests | 35 passed with zero retries, including the existing accessibility checks, both Lab experiments, terminal, palette, résumé downloads, credentials, 3D interactions and seven viewport widths |
| Static server without SPA fallback | All 70 output files served from /portfolio/ with identical bytes. All seven pages passed direct visits, slash redirects, refresh and explicit index.html access, with JavaScript enabled and disabled. An unknown nested path returned HTTP 404 and the Home link worked. |
| Deployment verification script | 47 local targets checked, including both fonts, images and responsive sources. All 38 public files matched the source. Canonical addresses, Open Graph URLs, structured data, robots sitemap reference and seven sitemap URLs passed. |
| Visual comparison | Homepage screenshots matched the prior release pixel for pixel in both themes at 1366 × 768 and 390 × 844. Each capture used a fresh browser context, a fixed clock and reduced motion. |
| Workflow | actionlint 1.7.12 passed. Deploys only from main. |

See [the local run log](test-run.txt). The first URL scan found an unprefixed About link in Credentials. That link was fixed before the passing run.

Tests ran on Linux with Node.js 24.24.0 and Chromium 158 using software WebGL. No remote push or GitHub Pages settings change was made during preparation. The actual hosted deployment depends on repository settings, permissions and a successful Actions run. See [the Windows deployment instructions](../README.md).
