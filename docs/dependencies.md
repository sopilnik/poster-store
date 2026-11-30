# Dependencies

Runtime packages end up in the static export, or in the checkout Worker's bundle (`stripe`, `zod`). Development
packages build, render, lint and test it. Versions are exact in `package.json` and resolved in `pnpm-lock.yaml`. Each
line carries the date of its last check.

## Runtime

| Name | Version | Purpose | Checked |
| --- | --- | --- | --- |
| @base-ui/react | 1.9.0 | Unstyled, accessible primitives under the components of `src/components/ui/`; shadcn/ui's `base-nova` style is built on it | 2026-11-30 |
| @hookform/resolvers | 5.9.2 | Connects the checkout form to its zod schema | 2026-11-30 |
| class-variance-authority | 0.7.1 | Variant classes of the shadcn/ui components | 2026-11-30 |
| cn | 0.5.0 | Merges Tailwind class names; one package in place of clsx and tailwind-merge, the `utils` alias of `components.json` | 2026-11-30 |
| lucide-react | 1.59.0 | Icons; the icon library `components.json` names | 2026-11-30 |
| next | 16.4.5 | Routes, layouts, metadata, sitemap and robots, built as a static export | 2026-11-30 |
| next-themes | 0.4.6 | The light and dark theme and its toggle | 2026-11-30 |
| react | 19.3.1 | UI | 2026-11-30 |
| react-dom | 19.3.1 | Renders the pages, and the poster and OG markup at build time | 2026-11-30 |
| react-hook-form | 7.90.0 | State and validation of the checkout form | 2026-11-30 |
| sonner | 2.0.8 | Toasts | 2026-11-30 |
| stripe | 23.0.0 | Stripe's own SDK in the checkout Worker: creates and reads Checkout sessions, verifies webhook signatures | 2026-11-30 |
| zod | 4.6.7 | One schema language for the checkout form and the Worker's request body | 2026-11-30 |

## Development

| Name | Version | Purpose | Checked |
| --- | --- | --- | --- |
| @playwright/test | 1.64.1 | End-to-end specs in `tests/e2e`, run against the built export | 2026-11-30 |
| @resvg/resvg-js | 2.6.2 | Renders the poster and OG SVGs to PNG at build time; native code, MPL-2.0, used unmodified | 2026-11-30 |
| @stylistic/eslint-plugin | 5.10.0 | Blank-line and block-padding rules (decision 0001) | 2026-11-30 |
| @tailwindcss/postcss | 4.3.3 | Tailwind's PostCSS plugin | 2026-11-30 |
| @testing-library/jest-dom | 7.0.1 | DOM matchers in the unit tests | 2026-11-30 |
| @testing-library/react | 16.3.3 | Renders components in the unit tests | 2026-11-30 |
| @testing-library/user-event | 14.6.8 | User input in the component tests | 2026-11-30 |
| @types/node | 26.6.5 | Node types for the scripts and the tests | 2026-11-30 |
| @types/react | 19.3.0 | React types | 2026-11-30 |
| @types/react-dom | 19.3.0 | React DOM types | 2026-11-30 |
| @vitejs/plugin-react | 6.1.2 | JSX transform for Vitest | 2026-11-30 |
| @vitest/coverage-v8 | 5.0.5 | Coverage for `pnpm test:coverage` | 2026-11-30 |
| eslint | 9.39.5 | Linter and style check | 2026-11-30 |
| eslint-config-next | 16.4.2 | Next.js and TypeScript rule sets | 2026-11-30 |
| jsdom | 30.1.3 | DOM for the unit tests | 2026-11-30 |
| shadcn | 4.23.1 | Adds and updates the components in `src/components/ui/`; its Tailwind stylesheet is imported by `app/globals.css` (decision 0002) | 2026-11-30 |
| tailwindcss | 4.3.3 | Styles | 2026-11-30 |
| tsx | 4.23.15 | Runs `scripts/render-posters.ts` | 2026-11-30 |
| tw-animate-css | 1.4.0 | Animation utilities the shadcn/ui components use | 2026-11-30 |
| typescript | 6.0.3 | Type checker | 2026-11-30 |
| vitest | 5.0.5 | Unit test runner | 2026-11-30 |
| wrangler | 4.153.0 | Runs, builds and deploys the checkout Worker | 2026-11-30 |
