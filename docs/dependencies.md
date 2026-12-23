# Dependencies

Runtime packages end up in the static export, or in the checkout Worker's bundle (`stripe`, `zod`). Development
packages build, render, lint and test it. Versions are exact in `package.json` and resolved in `pnpm-lock.yaml`. Each
line carries the date of its last check.

## Runtime

| Name | Version | Purpose | Why this one | Alternative that lost | Checked |
| --- | --- | --- | --- | --- | --- |
| @base-ui/react | 1.9.0 | Unstyled, accessible primitives: the components of `src/components/ui/`, and the radio groups of the theme toggle and the product options | shadcn/ui's `base-nova` style, set in `components.json`, is built on it | not recorded | 2026-11-30 |
| @hookform/resolvers | 7.0.20 | Connects the checkout form to its zod schema | react-hook-form's own resolver package; `zodResolver` in `CheckoutForm.tsx` | not recorded | 2026-12-22 |
| class-variance-authority | 0.7.1 | Variant classes of the shadcn/ui components | the shadcn/ui `button` and `badge` are written with it | not recorded | 2026-11-30 |
| cn | 0.5.0 | Merges Tailwind class names; one package in place of clsx and tailwind-merge | published from shadcn's own repository (`shadcn-ui/cn`); the `utils` alias of `components.json` | not recorded | 2026-11-30 |
| lucide-react | 1.93.0 | Icons | the icon library `components.json` names | not recorded | 2026-12-23 |
| next | 16.5.2 | Routes, layouts, metadata, sitemap and robots, built as a static export | not recorded | not recorded | 2026-12-23 |
| next-themes | 0.4.6 | The light and dark theme and its toggle | not recorded | not recorded. If its maintenance stops: our own provider for what the store uses, the `class` attribute on `<html>`, the system default, the stored choice and switching without transitions | 2026-11-30 |
| react | 19.3.1 | UI | Next.js requires it (a peer dependency) | none | 2026-11-30 |
| react-dom | 19.3.1 | Renders the pages, and the poster and OG markup at build time | Next.js requires it (a peer dependency) | none | 2026-11-30 |
| react-hook-form | 7.93.0 | State and validation of the checkout form | not recorded | not recorded | 2026-12-22 |
| sonner | 2.0.8 | Toasts | shadcn/ui's toast component, wrapped in `src/components/ui/sonner.tsx` | not recorded | 2026-11-30 |
| stripe | 23.3.0 | Creates and reads Checkout sessions in the Worker, verifies webhook signatures | Stripe's own SDK; it runs on Workers through its fetch client and SubtleCrypto provider (`functions/checkout/worker.ts`) | not recorded | 2026-12-22 |
| zod | 4.6.7 | Schemas of the checkout form and of the Worker's request body | one schema library for both sides, and the one `@hookform/resolvers` reads | not recorded | 2026-11-30 |

## Development

| Name | Version | Purpose | Checked |
| --- | --- | --- | --- |
| @playwright/test | 1.66.0 | End-to-end specs in `tests/e2e`, run against the built export | 2026-12-23 |
| @resvg/resvg-js | 2.6.2 | Renders the poster and OG SVGs to PNG at build time; native code, MPL-2.0, used unmodified | 2026-11-30 |
| @stylistic/eslint-plugin | 6.1.0 | Blank-line and block-padding rules (decision 0001) | 2026-12-22 |
| @tailwindcss/postcss | 4.3.3 | Tailwind's PostCSS plugin | 2026-11-30 |
| @testing-library/jest-dom | 8.0.0 | DOM matchers in the unit tests | 2026-12-22 |
| @testing-library/react | 16.3.3 | Renders components in the unit tests | 2026-11-30 |
| @testing-library/user-event | 14.6.15 | User input in the component tests | 2026-12-23 |
| @types/node | 26.6.12 | Node types for the scripts and the tests | 2026-12-23 |
| @types/react | 19.3.4 | React types | 2026-12-23 |
| @types/react-dom | 19.3.0 | React DOM types | 2026-11-30 |
| @vitejs/plugin-react | 6.1.2 | JSX transform for Vitest | 2026-11-30 |
| @vitest/coverage-v8 | 5.0.5 | Coverage for `pnpm test:coverage` | 2026-11-30 |
| eslint | 9.39.5 | Linter and style check | 2026-11-30 |
| eslint-config-next | 16.5.2 | Next.js and TypeScript rule sets | 2026-12-23 |
| jsdom | 31.3.0 | DOM for the unit tests | 2026-12-22 |
| shadcn | 4.24.1 | Adds and updates the components in `src/components/ui/`; its Tailwind stylesheet is imported by `app/globals.css` (decision 0002) | 2026-12-22 |
| tailwindcss | 4.3.3 | Styles | 2026-11-30 |
| tsx | 4.23.16 | Runs `scripts/render-posters.ts` | 2026-12-23 |
| tw-animate-css | 1.5.0 | Animation utilities the shadcn/ui components use | 2026-12-23 |
| typescript | 6.0.3 | Type checker | 2026-11-30 |
| vitest | 5.0.5 | Unit test runner | 2026-11-30 |
| wrangler | 4.173.1 | Runs, builds and deploys the checkout Worker | 2026-12-22 |
