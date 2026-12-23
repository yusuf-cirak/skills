# CI and build speed

**Rules:** `skills/backend/backend-engineering/references/build-ci-performance.md` (performance method, generator scoping, CI); for C#, `skills/csharp/csharp/references/build-and-analyzers.md`.

**Skip when:** the repo has no CI, or the pipeline is already fast enough that nobody waits for it.

## Find

1. Take step durations from at least ten recent successful runs. Use the median.
2. Pick the step with the largest cost. Profile it (a build trace, test timings) before naming a cause.

Usual causes: missing or never-hit dependency cache, repeated restore or build, generators or analyzers running where they produce nothing, independent jobs in sequence, infrastructure started per test class instead of once per assembly.

## Fix

Fix one cause. Every check that ran before must still run and still be able to fail the build. Do not remove tests, narrow triggers or drop the audit job to save time.

## Evidence

Median before, and the time after from the PR's own CI run or repeated local runs, measured the same way with the same cache state. Compare the number of tests executed before and after.

## Stop

Open no PR when the gain is within the normal spread between runs.
