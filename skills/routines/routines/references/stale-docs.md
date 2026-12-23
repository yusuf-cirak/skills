# Stale docs

**Rules:** `skills/backend/backend-engineering/references/build-ci-performance.md` (ADR practice, quoted counts and timings go stale).

**Skip when:** the repo has no docs beyond generated ones.

## Find

1. List code changes since the last run of this routine, or in the last 30 days. Find the docs that describe that code.
2. Check each factual claim against the code: commands, paths, configuration keys and defaults, endpoints, versions, links. Run documented commands when they are safe and local.
3. Look for quoted test counts and timings.

## Fix

Correct the wrong claims and nothing else. Do not rewrite style or add new pages. Replace a quoted count or timing with the command that produces it. Delete a section when what it describes is gone.

Do not edit accepted decision records to match newer code: they record what was decided then. Report that a new record is needed.

When docs and code disagree and the docs may be right, report it as a possible bug.

## Evidence

For each corrected claim, the file and line in the code that shows the current behavior.

## Stop

Stop at one document or one topic per PR.
