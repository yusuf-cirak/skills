# Dependency audit

**Rules:** `skills/backend/backend-engineering/references/build-ci-performance.md` (dependencies, CI audit job); for C#, `skills/csharp/csharp-hardening/SKILL.md` (supply chain).

**Skip when:** a dependency bot already opens security PRs. This routine then only reports what the bot cannot fix.

## Find

1. Run the stack's audit including transitive packages, for example `dotnet list package --vulnerable --include-transitive`, `npm audit`, `govulncheck ./...` or `cargo audit`.
2. Sort by severity, then by whether the vulnerable code is reachable from this repo. Pick the first one.

## Fix

Upgrade to the lowest version that contains the fix, in the repo's central version file when it has one. Prefer upgrading the direct dependency that brings the package in. Otherwise add a transitive override with a comment naming the advisory and why it is or is not exploitable here.

Read the changelog between the two versions. Report instead of upgrading when the fix needs a major version with breaking changes, or when the version crosses a license change: the pin may be deliberate.

Do not bump unrelated packages.

## Evidence

Advisory id, audit output before and after, and the full test run.

## Stop

If no fixed version exists, report the advisory and whether the code is reachable. Do not suppress it.
