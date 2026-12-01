# Architecture

## Where a new piece goes
- A new poster: a product in `PRODUCTS` (`src/catalog/products.ts`) using one of the templates. A new template is a
  component in `src/posters/templates/`, a variant of `PosterSpec` (`src/posters/types.ts`) and a case in the `switch`
  of `src/posters/Poster.tsx`, which the type checker forces through its `never` branch. `pnpm render` then writes its
  PNGs, and the sitemap and the product page's static params pick the product up from `PRODUCTS`.
- A new page: a folder under `app/`. The site is a static export, so a dynamic segment needs `generateStaticParams`,
  and nothing may depend on a request at runtime. A page meant for search engines also goes into `PATHS` of
  `app/sitemap.ts`.
- A new UI primitive: `pnpm exec shadcn add` into `src/components/ui/`, which keeps the CLI's style and stays outside
  the authored style rules of `eslint.config.mjs`. Everything built on top of it goes into a feature folder of
  `src/components/`.
- A new route of the checkout Worker: its path in `src/checkout/routes.ts`, its handler in
  `functions/checkout/handler.ts`, and the same path in the Cloudflare custom rule that blocks every other path
  (`functions/checkout/README.md`, «Abuse limits»).
- Code the store and the Worker both need: `src/catalog`, `src/cart` or `src/checkout`, without React or browser APIs
  in the modules the Worker imports.

## Shape
A Next.js App Router site built with `output: 'export'` into `out/`, served from bunny.net behind its edge rules, and
one Cloudflare Worker in `functions/checkout/` that opens Stripe Checkout sessions in test mode. The browser holds the
cart in `localStorage` and the placed order in `sessionStorage`. Posters and OG images are rendered from SVG templates
to PNG by `scripts/render-posters.ts` before every build and are not tracked.

## Module graph
<!-- generated: depcruise --no-config --ts-config tsconfig.json --include-only '^(app|functions|scripts|src)/' --exclude '\.test\.' --collapse '^(app|scripts|functions/[^/]+|src/[^/]+)/' --output-type text app functions scripts src -->
```text
app/ → src/components/
app/ → src/lib/
app/ → src/checkout/
app/ → src/catalog/
app/ → src/cart/
functions/checkout/ → src/checkout/
functions/checkout/ → src/cart/
functions/checkout/ → src/catalog/
scripts/ → src/catalog/
scripts/ → src/lib/
scripts/ → src/og/
scripts/ → src/posters/
src/cart/ → src/catalog/
src/checkout/ → src/cart/
src/components/ → src/cart/
src/components/ → src/lib/
src/components/ → src/posters/
src/components/ → src/catalog/
src/components/ → src/checkout/
src/components/ → src/hooks/
src/lib/ → src/catalog/
src/og/ → src/posters/
```

## Invariants
- Prices are computed only from the catalog. The Worker re-prices every cart line from `src/catalog` and
  `src/cart/totals.ts`, the same modules the pages use, and ignores any amount the browser could send.
- The modules the Worker imports from `src/` type-check under `tsconfig.functions.json`, whose libraries are
  `esnext` and `webworker` with no DOM, so a browser API there fails `pnpm typecheck`.
- Posters are deterministic: `src/posters` and `src/og` may not read `Date`, `performance` or `Math.random`
  (`eslint.config.mjs`); variation comes from each product's `seed`. The golden PNG test relies on it.
- What browser storage returns is parsed again on every read: an unknown SKU is dropped, a quantity is clamped to
  `MIN_QTY`…`MAX_QTY`, and a malformed order reads as none.
- The cart and order limits (`MAX_QTY`, `MAX_CART_LINES`) and the Worker's paths are defined once in `src/` and
  imported by both sides.

## Security
- Trust boundaries:
  - the Worker's request bodies and query, parsed by zod in `functions/checkout/schema.ts`, with bodies capped at
    8 KB and 64 KB;
  - Stripe's webhook calls, accepted only with a valid `stripe-signature`;
  - the browser's own storage, parsed as above;
  - the build environment variables (`SITE_URL`, `AUTHOR_URL`, `NEXT_PUBLIC_CHECKOUT_API`), read by
    `src/lib/site.ts` and `src/lib/siteServer.ts`.
- Roles and access matrix: none. There are no accounts and no database. The Worker allows cross-origin calls only
  from the origin of `SITE_URL` and refuses a session-creation request that carries any other `Origin`; the lookup
  and a request with no `Origin` are not checked.
- Public entry points:
  - the static pages;
  - `POST /checkout/session`, `GET /checkout/session?id=` and `POST /stripe/webhook` on the Worker's origin, behind
    the Cloudflare rate-limit and path rules.
- Classes of data:
  - the cart, in `localStorage`;
  - every placed order, demo or card, in the tab's `sessionStorage` under `formline.order`: its lines and totals and
    the buyer's full name, email and shipping address. It stays until the tab closes or the next order replaces it, so
    the confirmation page can show it. A card order is stored as pending before the Worker is called, and removed if
    that call fails. If the buyer comes back to the checkout while it is still pending and the cart is empty, its
    lines go back into the cart and it is removed; with items in the cart it stays. The name and address never leave
    the browser;
  - the email of a card checkout, sent to Stripe as the customer email.
  - A session lookup returns the session's id, status, payment status, total, currency and order id, and no address
    or email. The webhook logs the session id, the order id and the payment status.
- Secrets, by name:
  - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, Worker secrets on Cloudflare; the Worker refuses a key that is
    not test-mode;
  - `BUNNY_STORAGE_PASSWORD` and `BUNNY_API_KEY`, deploying and purging the static site;
  - `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, deploying the Worker.
  - The last four are secrets of the `production` environment in GitHub Actions; the CI token is read-only.
