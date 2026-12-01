# 0003 Let cross-spawn 7.1.1 in before it is a week old

Status: accepted, expires 2026-12-06

## Context
The lock had cross-spawn 7.0.6, pulled by eslint (`^7.0.6`) and by execa 5.1.1 (`^7.0.3`) and 9.6.1 (`^7.0.6`) under
the shadcn CLI. Three advisories cover it, all about how arguments reach `cmd.exe` on Windows:

- GHSA-ghv9-86vm-4v8m (CVE-2026-137199, critical), `>= 7.0.0, < 7.1.0`: arguments to a batch file that forwards them
  are parsed twice by `cmd.exe`, and a crafted one could break out of its quotes and run a command. The audit reads it
  from the advisory database and fails on it.
- GHSA-m6qr-m48x-3xhh (CVE-2026-137198, medium), `>= 7.0.4, < 7.1.0`: two or more backslashes before a double quote,
  or at the end of an argument, could split it or swallow the next ones.
- GHSA-w3gc-668g-rf8f (CVE-2026-137197, high), `>= 7.0.0, < 7.1.1`: 7.1.0 escapes a batch file the new way only when
  it recognises one, and a command name with double quotes, a space or another character where `cmd.exe` ends the
  name, trailing whitespace, or a `PATHEXT` of the child's own could slip past.

The maintainers published the last two in the package's repository; the advisory database does not list them yet, so
the audit would pass 7.1.0 today and fail it once they arrive. Nothing in the store spawns a process with outside
input, and CI runs on Linux.

7.1.1 is the first release none of the three covers. On top of 7.1.0's changes (batch-file arguments quoted instead of
escaped with `^`, `%` kept from expanding, `cmd.exe` run with `/e:on /v:off`, line breaks refused), it always quotes
the command name for `cmd.exe` and strips double quotes from it, treats any trailing whitespace like a trailing space,
and looks the command up with the child's `PATHEXT`. All of it sits behind the package's Windows check. Its
dependencies are the same as 7.0.6's, and pnpm runs none of its scripts on install. It was published on 2026-11-28,
and `minimumReleaseAge` in `pnpm-workspace.yaml` refuses any version younger than a week.

## Decision
cross-spawn goes to 7.1.1 in the lock file alone; every range that asks for it admits 7.1.1, so no override is needed.
`minimumReleaseAgeExclude` lists exactly `cross-spawn@7.1.1`, beside the two entries of 0002.

## Alternatives
7.1.0 is four hours older but still inside GHSA-w3gc-668g-rf8f. 7.1.2 fixes no advisory, only a Windows regression:
a batch file found on the `PATH` could not locate its own folder. An ignore entry for the advisory would keep the
affected copy in the lock. Waiting until 2026-12-05, when 7.1.1 is a week old, would leave the audit red until then.

## Consequences
The entry is removed by the first dependency update after 2026-12-06, when the minimum age passes 7.1.1 on its own.
