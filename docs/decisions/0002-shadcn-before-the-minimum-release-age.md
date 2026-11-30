# 0002 Let shadcn 4.23.1 in before it is a week old

Status: accepted, expires 2026-12-03

## Context
The audit reports GHSA-g3hv-75wg-m249: minimatch `>=7.0.0 <11.0.1` can be driven into a denial of service through
globparts amplification. One affected copy, 10.2.6, came through the shadcn CLI: shadcn 4.22.0 asks for ts-morph
`^26.0.0`, which asks for `@ts-morph/common` `~0.27.0`, which asks for minimatch `^10.0.1`. shadcn 4.23.1 is the first
release that moves to ts-morph 28; its `@ts-morph/common` 0.29.1 asks for minimatch `^11.0.1`. Its release notes name
the advisory as the reason.

shadcn 4.23.1 and the `@shadcn/registry` 0.2.2 it pins exactly were published on 2026-11-25. `minimumReleaseAge` in
`pnpm-workspace.yaml` refuses any version younger than a week, and pnpm checks the lock file against it on
`pnpm install --frozen-lockfile` too, so CI would refuse the lock without an exception.

## Decision
shadcn goes to 4.23.1, and `minimumReleaseAgeExclude` lists exactly `shadcn@4.23.1` and `@shadcn/registry@0.2.2`.
Every other version that enters the lock with this change is older than a week. The same release drops
`@modelcontextprotocol/sdk` for `@modelcontextprotocol/server`, so hono, `@hono/node-server` and the express stack
under the old SDK leave the tree; the store does not use `shadcn mcp`.

## Alternatives
An override that forces minimatch 11 under `@ts-morph/common` 0.27.0 would put a major version under a package that
asks for 10, and would need its own expiry. An ignore entry for the advisory would keep the affected copy for the
same two days. Waiting until 2026-12-02, when both versions are a week old, would leave the audit red until then.

## Consequences
Both entries are removed by the first dependency update after 2026-12-03, when the minimum age passes them on its own;
the list is then empty again.
