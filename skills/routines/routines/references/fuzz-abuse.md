# Fuzz and abuse

**Rules:** `skills/backend/backend-engineering/references/testing-strategy.md` (security tests) and `skills/backend/backend-engineering/references/untrusted-input-outbound.md`; for C#, `skills/csharp/csharp-validation/SKILL.md` and `skills/csharp/csharp-hardening/SKILL.md`.

**Skip when:** nothing in the repo accepts outside input, or the application cannot start locally.

## Find

1. List the entry points: endpoints, consumers, parsers, file imports. Pick one that changed recently or that no earlier PR of this routine covered.
2. Start the application locally with synthetic data. Confirm that outbound calls go to local fakes.
3. Attack that entry point with the list in the rules: tampered input, another tenant's data, broken flow, parallel requests, volume, injection, abuse of valid features. Use the stack's fuzzer for parsers, with a time limit and a recorded seed.

A finding is a crash, an unhandled 5xx, a hang, changed state after a refused request, or a response that leaks internals.

## Fix

Reduce the finding to the smallest input. Write a failing test from it, then fix the cause at the boundary the rules name. Also test a legitimate look-alike input, so the guard does not block everything.

## Evidence

The input, the failing test before the fix, and the passing suite after it. If the finding is exploitable, follow the last paragraph of `contract.md`.

## Stop

No finding within the time limit: report the entry point, the attacks tried and the seed. Open no PR.
