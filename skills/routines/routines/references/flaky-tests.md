# Flaky tests

**Rules:** `skills/backend/backend-engineering/references/testing-strategy.md` (principles 5 and 6, isolation of shared state, traps); for C#, `skills/csharp/csharp-testing/SKILL.md`.

**Skip when:** the repo has no test suite.

## Find

1. Read recent CI runs for tests that failed and then passed on the same commit.
2. Run the suite several times locally, in random order if the runner supports it. Record the failure count per test.
3. Pick the test that fails most often.

## Fix

Reproduce the failure first, then find its cause. Usual ones: state that outlives a reset (process memory, local mirrors, static meters), a fixed sleep instead of a poll with a deadline, the wall clock, unseeded random data, dependence on test order.

If the test exposes a race in production code, fix the production code, or report it when the fix is large. Do not hide it in the test.

## Evidence

Failure rate before and after, over the same number of runs. Use enough runs that the old rate would almost certainly have shown a failure: a test that failed 1 in 10 needs about 50 clean runs.

## Stop

If the failure cannot be reproduced, report the test, the CI links and the suspected cause. Do not open a PR on a guess.
