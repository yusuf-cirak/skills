# Mutation gaps

**Rules:** `skills/backend/backend-engineering/references/testing-strategy.md` (mutation tests); for C#, `skills/csharp/csharp-testing/SKILL.md`.

**Skip when:** the repo has no unit tests over real logic.

## Find

1. List logic files changed since the last run of this routine, or in the last 30 days. Prefer money, permissions, state transitions and limits.
2. Run the mutation tool for the stack on those files only, never on the whole repo. With no usable tool, break key conditions by hand one at a time and restore each.
3. Pick the surviving mutants in one file or class.

## Fix

Add or strengthen assertions so the mutant dies. Change tests only. If a mutant reveals a real bug, report it; do not write a test that locks the bug in. Note mutants that do not change behavior as equivalent.

Do not add a mutation tool to the repo's dependencies. Run it as an external tool.

## Evidence

A table of mutant, survived before, killed by which test. Confirm that production files are unchanged in the diff.

## Stop

Stop at one file or class, even when more mutants survive.
